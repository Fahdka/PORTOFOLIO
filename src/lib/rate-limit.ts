import { createHash, randomBytes } from "node:crypto";

export type RateLimitBucket =
  | "contact"
  | "cvRequest"
  | "whatsapp"
  | "revalidate"
  | "emailGlobal";

export interface RateLimitPolicy {
  readonly limit: number;
  readonly windowMs: number;
  readonly lockoutMs: number;
}

export interface RateLimitResult {
  readonly allowed: boolean;
  readonly limit: number;
  readonly remaining: number;
  /** Unix epoch timestamp in milliseconds when the current window or lockout expires. */
  readonly resetAt: number;
  readonly retryAfterSeconds: number;
}

export const RATE_LIMIT_POLICIES: Readonly<
  Record<RateLimitBucket, RateLimitPolicy>
> = {
  contact: {
    limit: 5,
    windowMs: 10 * 60 * 1000, // 10 minutes
    lockoutMs: 15 * 60 * 1000, // 15 minutes
  },
  cvRequest: {
    limit: 5,
    windowMs: 10 * 60 * 1000, // 10 minutes
    lockoutMs: 15 * 60 * 1000, // 15 minutes
  },
  whatsapp: {
    limit: 20,
    windowMs: 60 * 1000, // 1 minute
    lockoutMs: 5 * 60 * 1000, // 5 minutes
  },
  revalidate: {
    limit: 30,
    windowMs: 60 * 1000, // 1 minute
    lockoutMs: 2 * 60 * 1000, // 2 minutes
  },
  emailGlobal: {
    limit: 60,
    windowMs: 60 * 60 * 1000, // 1 hour
    lockoutMs: 15 * 60 * 1000, // 15 minutes
  },
};

export const MAX_MEMORY_ENTRIES = 2000;
const PRUNE_INTERVAL_MS = 60 * 1000;
const UPSTASH_TIMEOUT_MS = 1500;
const GLOBAL_EMAIL_KEY = "global:resend";

interface MemoryEntry {
  timestamps: number[];
  lockedUntil: number;
  expiresAt: number;
}

interface GlobalRateLimitState {
  store: Map<string, MemoryEntry>;
  lastPrunedAt: number;
}

const GLOBAL_STORE_KEY = Symbol.for("fahdka.rateLimitState.v2");

function getMemoryState(): GlobalRateLimitState {
  const g = globalThis as Record<PropertyKey, unknown>;
  const existing = g[GLOBAL_STORE_KEY] as GlobalRateLimitState | undefined;
  if (existing && existing.store instanceof Map) {
    return existing;
  }
  const initialized: GlobalRateLimitState = {
    store: new Map<string, MemoryEntry>(),
    lastPrunedAt: Date.now(),
  };
  g[GLOBAL_STORE_KEY] = initialized;
  return initialized;
}

function normalizeRawIp(raw: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .trim()
    .toLowerCase()
    .slice(0, 128);
  return cleaned.length > 0 ? cleaned : null;
}

function extractFirstForwardedIp(raw: string | null): string | null {
  if (!raw) return null;
  for (const part of raw.split(",")) {
    const candidate = normalizeRawIp(part);
    if (candidate) return candidate;
  }
  return null;
}

/**
 * Extract client IP with strict proxy trust boundary enforcement.
 * On Vercel (`VERCEL === "1"`), `cf-connecting-ip` is ONLY trusted when
 * `TRUST_CLOUDFLARE_PROXY === "true"` is explicitly enabled; otherwise Vercel's
 * edge-verified headers take precedence to prevent client-header spoofing.
 */
export function extractClientIp(headerSource: Headers): string {
  const isVercel = process.env.VERCEL === "1";
  const trustCloudflare = process.env.TRUST_CLOUDFLARE_PROXY === "true";

  if (trustCloudflare || (!isVercel && headerSource.has("cf-connecting-ip") && process.env.TRUST_CLOUDFLARE_PROXY !== "false")) {
    const cfIp = normalizeRawIp(headerSource.get("cf-connecting-ip"));
    if (cfIp) return cfIp;
  }

  const vercelForwarded = extractFirstForwardedIp(
    headerSource.get("x-vercel-forwarded-for")
  );
  if (vercelForwarded) return vercelForwarded;

  const realIp = normalizeRawIp(headerSource.get("x-real-ip"));
  if (realIp) return realIp;

  const forwardedFor = extractFirstForwardedIp(
    headerSource.get("x-forwarded-for")
  );
  if (forwardedFor) return forwardedFor;

  return "anonymous";
}

/**
 * Return the resolved client IP for upstream Turnstile `remoteip` checks
 * (never logged or persisted in raw form).
 */
export function getClientIpForTurnstile(
  headerSource: Headers
): string | undefined {
  const ip = extractClientIp(headerSource);
  return ip === "anonymous" ? undefined : ip;
}

function buildHashedClientKey(
  bucket: RateLimitBucket,
  rawIdentity: string
): string {
  const salt =
    process.env.RATE_LIMIT_SALT ||
    process.env.SANITY_REVALIDATE_SECRET ||
    "fahdka-rl-v2";

  return createHash("sha256")
    .update(`${salt}:${bucket}:${rawIdentity}`)
    .digest("hex");
}

function pruneMemoryStore(state: GlobalRateLimitState, now: number): void {
  // Stage 1: Remove all expired entries (neither active sliding window nor active lockout)
  for (const [key, entry] of state.store.entries()) {
    if (entry.expiresAt <= now && entry.lockedUntil <= now) {
      state.store.delete(key);
    }
  }
  state.lastPrunedAt = now;

  // Stage 2a: Prioritize evicting oldest NON-LOCKED entries first so spoofed IP floods
  // cannot evict active lockout penalties from memory
  if (state.store.size >= MAX_MEMORY_ENTRIES) {
    for (const [key, entry] of state.store.entries()) {
      if (state.store.size < MAX_MEMORY_ENTRIES) break;
      if (entry.lockedUntil <= now) {
        state.store.delete(key);
      }
    }
  }

  // Stage 2b: Hard upper-bound fallback only if every remaining entry is actively locked out
  while (state.store.size >= MAX_MEMORY_ENTRIES) {
    const oldestKey = state.store.keys().next().value;
    if (oldestKey === undefined) break;
    state.store.delete(oldestKey);
  }
}

function evaluateInMemory(
  storeKey: string,
  policy: RateLimitPolicy,
  now: number
): RateLimitResult {
  const state = getMemoryState();

  if (
    now - state.lastPrunedAt >= PRUNE_INTERVAL_MS ||
    state.store.size >= MAX_MEMORY_ENTRIES
  ) {
    pruneMemoryStore(state, now);
  }

  const existing = state.store.get(storeKey);

  // Active lockout check
  if (existing && existing.lockedUntil > now) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existing.lockedUntil - now) / 1000)
    );
    return {
      allowed: false,
      limit: policy.limit,
      remaining: 0,
      resetAt: existing.lockedUntil,
      retryAfterSeconds,
    };
  }

  const windowStart = now - policy.windowMs;
  const recentTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > windowStart)
    : [];

  // Sliding window threshold exceeded -> trigger lockout cooldown
  if (recentTimestamps.length >= policy.limit) {
    const lockedUntil = now + policy.lockoutMs;
    const retryAfterSeconds = Math.max(1, Math.ceil(policy.lockoutMs / 1000));
    state.store.set(storeKey, {
      timestamps: [],
      lockedUntil,
      expiresAt: lockedUntil,
    });
    return {
      allowed: false,
      limit: policy.limit,
      remaining: 0,
      resetAt: lockedUntil,
      retryAfterSeconds,
    };
  }

  recentTimestamps.push(now);
  const oldestTs = recentTimestamps[0] ?? now;
  const resetAt = oldestTs + policy.windowMs;
  const remaining = Math.max(0, policy.limit - recentTimestamps.length);

  state.store.set(storeKey, {
    timestamps: recentTimestamps,
    lockedUntil: 0,
    expiresAt: now + policy.windowMs,
  });

  return {
    allowed: true,
    limit: policy.limit,
    remaining,
    resetAt,
    retryAfterSeconds: 0,
  };
}

// Atomic sliding-window + lockout Lua script executed via Upstash REST API
const UPSTASH_LUA_SCRIPT = `
local windowKey = KEYS[1]
local lockKey = KEYS[2]
local now = tonumber(ARGV[1])
local windowMs = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local lockoutMs = tonumber(ARGV[4])
local member = ARGV[5]

local lockTtl = redis.call('PTTL', lockKey)
if lockTtl and lockTtl > 0 then
  return {0, 0, now + lockTtl, math.ceil(lockTtl / 1000)}
end

redis.call('ZREMRANGEBYSCORE', windowKey, '-inf', now - windowMs)
local count = redis.call('ZCARD', windowKey)

if count >= limit then
  redis.call('SET', lockKey, '1', 'PX', lockoutMs)
  redis.call('DEL', windowKey)
  return {0, 0, now + lockoutMs, math.ceil(lockoutMs / 1000)}
end

redis.call('ZADD', windowKey, now, member)
redis.call('PEXPIRE', windowKey, windowMs)

local oldest = redis.call('ZRANGE', windowKey, 0, 0, 'WITHSCORES')
local oldestTs = now
if oldest and oldest[2] then
  oldestTs = tonumber(oldest[2]) or now
end

local remaining = limit - (count + 1)
if remaining < 0 then
  remaining = 0
end

return {1, remaining, oldestTs + windowMs, 0}
`.trim();

interface UpstashEvalResponse {
  result?: unknown;
  error?: string;
}

async function evaluateWithUpstash(
  bucket: RateLimitBucket,
  keyIdentity: string,
  policy: RateLimitPolicy,
  now: number,
  restUrl: string,
  restToken: string
): Promise<RateLimitResult | null> {
  const normalizedUrl = restUrl.trim().replace(/\/+$/, "");
  if (
    !normalizedUrl.startsWith("https://") &&
    !normalizedUrl.startsWith("http://")
  ) {
    return null;
  }

  const windowKey = `fahdka:rl:v2:${bucket}:${keyIdentity}:win`;
  const lockKey = `fahdka:rl:v2:${bucket}:${keyIdentity}:lock`;
  const member = `${now}:${randomBytes(6).toString("hex")}`;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTASH_TIMEOUT_MS);

  try {
    const response = await fetch(normalizedUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${restToken.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        "EVAL",
        UPSTASH_LUA_SCRIPT,
        "2",
        windowKey,
        lockKey,
        String(now),
        String(policy.windowMs),
        String(policy.limit),
        String(policy.lockoutMs),
        member,
      ]),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as UpstashEvalResponse;
    if (
      payload.error ||
      !Array.isArray(payload.result) ||
      payload.result.length < 4
    ) {
      return null;
    }

    const allowedFlag = Number(payload.result[0]);
    const remaining = Number(payload.result[1]);
    const resetAt = Number(payload.result[2]);
    const retryAfterSeconds = Number(payload.result[3]);

    if (
      !Number.isFinite(allowedFlag) ||
      !Number.isFinite(remaining) ||
      !Number.isFinite(resetAt) ||
      !Number.isFinite(retryAfterSeconds)
    ) {
      return null;
    }

    const allowed = allowedFlag === 1;
    return {
      allowed,
      limit: policy.limit,
      remaining: Math.max(0, Math.floor(remaining)),
      resetAt: Math.floor(resetAt),
      retryAfterSeconds: allowed ? 0 : Math.max(1, Math.ceil(retryAfterSeconds)),
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

async function evaluateBucket(
  bucket: RateLimitBucket,
  keyIdentity: string
): Promise<RateLimitResult> {
  const policy = RATE_LIMIT_POLICIES[bucket];
  const now = Date.now();

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    const upstashResult = await evaluateWithUpstash(
      bucket,
      keyIdentity,
      policy,
      now,
      upstashUrl,
      upstashToken
    );
    if (upstashResult) {
      return upstashResult;
    }
  }

  return evaluateInMemory(`${bucket}:${keyIdentity}`, policy, now);
}

/**
 * Evaluate sliding-window + progressive lockout rate limit for a given per-client bucket.
 * Uses Upstash Redis REST API when configured, with an automatic bounded in-memory fallback.
 */
export async function checkRateLimit(
  bucket: Exclude<RateLimitBucket, "emailGlobal">,
  headerSource: Headers
): Promise<RateLimitResult> {
  const ip = extractClientIp(headerSource);
  const clientHash = buildHashedClientKey(bucket, ip);
  return evaluateBucket(bucket, clientHash);
}

/**
 * Global outbound Resend circuit breaker (`60` emails / 1 hour, `15 min` cooldown)
 * to protect free-tier email quotas against distributed proxy spam.
 */
export async function checkGlobalEmailBudget(): Promise<RateLimitResult> {
  return evaluateBucket("emailGlobal", GLOBAL_EMAIL_KEY);
}

/**
 * Build standard HTTP rate-limit headers.
 * Includes `Retry-After` whenever the request is blocked (429).
 */
export function buildRateLimitHeaders(
  result: RateLimitResult
): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };

  if (!result.allowed) {
    headers["Retry-After"] = String(Math.max(1, result.retryAfterSeconds));
  }

  return headers;
}
