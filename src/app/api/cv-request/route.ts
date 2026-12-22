import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { verifyTurnstileToken } from "@/lib/turnstile";

type CvPurpose =
  | "recruitment"
  | "project"
  | "internship_scholarship"
  | "other";

const PURPOSE_LABELS: Record<CvPurpose, string> = {
  recruitment: "Recruitment / HRD",
  project: "Project Inquiry",
  internship_scholarship: "Internship / Scholarship",
  other: "Other",
};

const cvRequestSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(100, "nameMax"),
  email: z.string().trim().pipe(z.email("emailInvalid").max(160, "emailInvalid")),
  organization: z.string().trim().min(2, "orgMin").max(120, "orgMax"),
  purpose: z.enum([
    "recruitment",
    "project",
    "internship_scholarship",
    "other",
  ]),
  cvLanguage: z.enum(["EN", "ID"]),
  locale: z.enum(["en", "id"]).optional().default("en"),
  website: z.string().optional().default(""),
  turnstileToken: z.string().max(4096).optional().default(""),
});

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n\u0000-\u001F\u007F]+/g, " ").trim();
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, messageKey: "validationError" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!rawBody || typeof rawBody !== "object") {
    return NextResponse.json(
      { ok: false, messageKey: "validationError" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const record = rawBody as Record<string, unknown>;
  const honeypot =
    typeof record.website === "string" ? record.website.trim() : "";

  // Honeypot: silently succeed for automated bots
  if (honeypot.length > 0) {
    return NextResponse.json(
      { ok: true, messageKey: "successSent" },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = cvRequestSchema.safeParse(rawBody);

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error).fieldErrors;
    return NextResponse.json(
      {
        ok: false,
        messageKey: "validationError",
        fieldErrors: {
          name: flattened.name?.[0],
          email: flattened.email?.[0],
          organization: flattened.organization?.[0],
        },
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const isHuman = await verifyTurnstileToken(parsed.data.turnstileToken);

  if (!isHuman) {
    return NextResponse.json(
      { ok: false, messageKey: "turnstileFailed" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const receiverEmail =
    process.env.CONTACT_RECEIVER_EMAIL || process.env.CONTACT_TO_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Portfolio CV Access <onboarding@resend.dev>";

  if (!resendApiKey || !receiverEmail) {
    return NextResponse.json(
      {
        ok: false,
        messageKey:
          process.env.NODE_ENV === "production"
            ? "serviceUnavailable"
            : "devNotConfigured",
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const name = sanitizeHeaderValue(parsed.data.name);
  const email = sanitizeHeaderValue(parsed.data.email);
  const organization = sanitizeHeaderValue(parsed.data.organization);
  const { purpose, cvLanguage, locale } = parsed.data;
  const purposeLabel = PURPOSE_LABELS[purpose];

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: receiverEmail,
      replyTo: email,
      subject: `[CV Access Request] ${organization} — ${name} (${cvLanguage})`,
      text: [
        "New verified CV access request from fahdka.my.id",
        "",
        `Name: ${name}`,
        `Email: ${email}`,
        `Organization: ${organization}`,
        `Purpose: ${purposeLabel}`,
        `Requested CV Language: ${cvLanguage}`,
        `Site Locale: ${locale.toUpperCase()}`,
        "",
        "Reply directly to this email to send the requested PDF resume or a temporary download link.",
      ].join("\n"),
    });

    if (error) {
      return NextResponse.json(
        { ok: false, messageKey: "sendFailed" },
        { status: 502, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      { ok: true, messageKey: "successSent" },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, messageKey: "sendFailed" },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }
}
