import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rate-limit";
import { readBodyWithLimit } from "@/lib/sanitize";

const MAX_BODY_BYTES = 128 * 1024; // 128 KB
const MAX_WEBHOOK_AGE_MS = 5 * 60 * 1000; // ±5 minutes replay window
const SANITY_SIGNATURE_HEADER = "sanity-webhook-signature";
const SIGNATURE_TIMESTAMP_RE = /\bt=(\d{10,16})\b/;

type SanityWebhookPayload = {
  _type?: string;
  slug?: string | { current?: string };
};

function extractSlug(payload: SanityWebhookPayload): string | null {
  if (typeof payload.slug === "string" && payload.slug.trim().length > 0) {
    return payload.slug.trim();
  }
  if (
    payload.slug &&
    typeof payload.slug === "object" &&
    typeof payload.slug.current === "string" &&
    payload.slug.current.trim().length > 0
  ) {
    return payload.slug.current.trim();
  }
  return null;
}

function getTagsForPayload(payload: SanityWebhookPayload): string[] {
  const slug = extractSlug(payload);

  switch (payload._type) {
    case "siteSettings":
      return ["siteSettings"];
    case "project":
      return slug ? ["projects", `project:${slug}`] : ["projects"];
    case "experience":
      return ["experiences"];
    case "certification":
      return ["certifications"];
    case "post":
      return slug ? ["posts", `post:${slug}`] : ["posts"];
    case "category":
      return ["posts"];
    default:
      return [];
  }
}

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit("revalidate", request.headers);
  const responseHeaders = {
    "Cache-Control": "no-store",
    ...buildRateLimitHeaders(rateLimit),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many revalidation requests. Please retry later.",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: responseHeaders,
      }
    );
  }

  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();

  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_REVALIDATE_SECRET is not configured on the server." },
      {
        status: 500,
        headers: responseHeaders,
      }
    );
  }

  const bodyRead = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (!bodyRead.ok) {
    return NextResponse.json(
      {
        error:
          bodyRead.reason === "too_large"
            ? "Webhook payload exceeds the 128 KB limit."
            : "Unable to read webhook request body.",
      },
      {
        status: bodyRead.status,
        headers: responseHeaders,
      }
    );
  }

  const signatureHeader = request.headers
    .get(SANITY_SIGNATURE_HEADER)
    ?.trim();

  if (!signatureHeader) {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired webhook signature" },
      {
        status: 401,
        headers: responseHeaders,
      }
    );
  }

  const timestampMatch = SIGNATURE_TIMESTAMP_RE.exec(signatureHeader);
  const timestampMs = timestampMatch ? Number(timestampMatch[1]) : Number.NaN;

  if (
    !Number.isFinite(timestampMs) ||
    Math.abs(Date.now() - timestampMs) > MAX_WEBHOOK_AGE_MS
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid or expired webhook signature" },
      {
        status: 401,
        headers: responseHeaders,
      }
    );
  }

  try {
    const boundedRequest = new NextRequest(request.url, {
      method: request.method,
      headers: request.headers,
      body: bodyRead.text,
    });

    const { isValidSignature, body } = await parseBody<SanityWebhookPayload>(
      boundedRequest,
      secret
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        {
          status: 401,
          headers: responseHeaders,
        }
      );
    }

    if (!body?._type) {
      return NextResponse.json(
        { error: "Missing document _type in webhook payload." },
        {
          status: 400,
          headers: responseHeaders,
        }
      );
    }

    const tags = getTagsForPayload(body);

    for (const tag of tags) {
      revalidateTag(tag, { expire: 0 });
    }

    return NextResponse.json(
      {
        revalidated: true,
        type: body._type,
        tags,
        now: Date.now(),
      },
      {
        status: 200,
        headers: responseHeaders,
      }
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON webhook payload." },
        {
          status: 400,
          headers: responseHeaders,
        }
      );
    }

    console.error(
      "[api/revalidate] Failed to process Sanity webhook:",
      error instanceof Error ? error.message : String(error)
    );
    return NextResponse.json(
      { error: "Failed to process revalidation webhook." },
      {
        status: 500,
        headers: responseHeaders,
      }
    );
  }
}
