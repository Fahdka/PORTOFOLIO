interface TurnstileVerifyResponse {
  success: boolean;
  hostname?: string;
}

const TURNSTILE_VERIFY_TIMEOUT_MS = 5000;

function getAllowedProductionHostnames(): Set<string> | null {
  const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!rawSiteUrl) return null;

  try {
    const parsedHost = new URL(rawSiteUrl).hostname.trim().toLowerCase();
    if (!parsedHost) return null;
    const bareHost = parsedHost.startsWith("www.")
      ? parsedHost.slice(4)
      : parsedHost;
    return new Set([bareHost, `www.${bareHost}`]);
  } catch {
    return null;
  }
}

export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }

  if (!token) {
    return false;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    TURNSTILE_VERIFY_TIMEOUT_MS
  );

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });

    if (remoteIp && remoteIp !== "anonymous") {
      body.set("remoteip", remoteIp);
    }

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        cache: "no-store",
        signal: controller.signal,
      }
    );

    if (!response.ok) {
      return false;
    }

    const result = (await response.json()) as TurnstileVerifyResponse;
    if (result.success !== true) {
      return false;
    }

    // In Vercel production, assert Turnstile token hostname matches canonical site domain
    if (process.env.VERCEL_ENV === "production") {
      const allowedHostnames = getAllowedProductionHostnames();
      if (allowedHostnames) {
        const verifiedHost = result.hostname?.trim().toLowerCase();
        if (!verifiedHost || !allowedHostnames.has(verifiedHost)) {
          return false;
        }
      }
    }

    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timeoutId);
  }
}
