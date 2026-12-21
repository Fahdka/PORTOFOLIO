import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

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
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();

  if (!secret) {
    return NextResponse.json(
      { error: "SANITY_REVALIDATE_SECRET is not configured on the server." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  try {
    const { isValidSignature, body } = await parseBody<SanityWebhookPayload>(
      request,
      secret
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        {
          status: 401,
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    if (!body?._type) {
      return NextResponse.json(
        { error: "Missing document _type in webhook payload." },
        {
          status: 400,
          headers: { "Cache-Control": "no-store" },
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
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error(
      "[api/revalidate] Failed to process Sanity webhook:",
      error instanceof Error ? error.message : String(error)
    );
    return NextResponse.json(
      { error: "Failed to process revalidation webhook." },
      {
        status: 500,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
