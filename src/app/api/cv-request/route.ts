import { NextResponse, type NextRequest } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import {
  buildRateLimitHeaders,
  checkGlobalEmailBudget,
  checkRateLimit,
  getClientIpForTurnstile,
} from "@/lib/rate-limit";
import {
  enforceJsonContentType,
  escapeHtml,
  readBodyWithLimit,
  stripControlChars,
} from "@/lib/sanitize";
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

const MAX_BODY_BYTES = 32 * 1024; // 32 KB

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

const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function buildCvRequestEmailHtml(params: {
  name: string;
  email: string;
  organization: string;
  purposeLabel: string;
  cvLanguage: string;
  locale: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeOrg = escapeHtml(params.organization);
  const safePurpose = escapeHtml(params.purposeLabel);
  const safeCvLang = escapeHtml(params.cvLanguage);
  const safeLocale = escapeHtml(params.locale.toUpperCase());

  return [
    '<!doctype html><html lang="en"><body style="font-family:Inter,system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">',
    '<h2 style="margin:0 0 12px;font-size:18px;">New verified CV access request from fahdka.my.id</h2>',
    '<table style="border-collapse:collapse;width:100%;max-width:560px;">',
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Name</td><td style="padding:6px 0;">${safeName}</td></tr>`,
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Email</td><td style="padding:6px 0;">${safeEmail}</td></tr>`,
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Organization</td><td style="padding:6px 0;">${safeOrg}</td></tr>`,
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Purpose</td><td style="padding:6px 0;">${safePurpose}</td></tr>`,
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Requested CV Language</td><td style="padding:6px 0;">${safeCvLang}</td></tr>`,
    `<tr><td style="padding:6px 10px 6px 0;font-weight:600;">Site Locale</td><td style="padding:6px 0;">${safeLocale}</td></tr>`,
    "</table>",
    '<p style="margin:16px 0 0;color:#475569;font-size:13px;">Reply directly to this email to send the requested PDF resume or a temporary download link.</p>',
    "</body></html>",
  ].join("");
}

export async function POST(request: NextRequest) {
  const rateLimit = await checkRateLimit("cvRequest", request.headers);
  const responseHeaders = {
    ...NO_STORE_HEADERS,
    ...buildRateLimitHeaders(rateLimit),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        messageKey: "rateLimited",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      { status: 429, headers: responseHeaders }
    );
  }

  if (!enforceJsonContentType(request)) {
    return NextResponse.json(
      {
        ok: false,
        messageKey: "validationError",
        error: "Content-Type must be application/json.",
      },
      { status: 415, headers: responseHeaders }
    );
  }

  const bodyRead = await readBodyWithLimit(request, MAX_BODY_BYTES);
  if (!bodyRead.ok) {
    return NextResponse.json(
      {
        ok: false,
        messageKey: "validationError",
        error:
          bodyRead.reason === "too_large"
            ? "Request payload exceeds the 32 KB limit."
            : "Unable to read request body.",
      },
      { status: bodyRead.status, headers: responseHeaders }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = JSON.parse(bodyRead.text);
  } catch {
    return NextResponse.json(
      { ok: false, messageKey: "validationError" },
      { status: 400, headers: responseHeaders }
    );
  }

  if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
    return NextResponse.json(
      { ok: false, messageKey: "validationError" },
      { status: 400, headers: responseHeaders }
    );
  }

  const record = rawBody as Record<string, unknown>;
  const honeypot =
    typeof record.website === "string" ? record.website.trim() : "";

  // Honeypot: silently succeed for automated bots without delivering email
  if (honeypot.length > 0) {
    return NextResponse.json(
      { ok: true, messageKey: "successSent" },
      { status: 200, headers: responseHeaders }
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
      { status: 400, headers: responseHeaders }
    );
  }

  const isHuman = await verifyTurnstileToken(
    parsed.data.turnstileToken,
    getClientIpForTurnstile(request.headers)
  );

  if (!isHuman) {
    return NextResponse.json(
      { ok: false, messageKey: "turnstileFailed" },
      { status: 403, headers: responseHeaders }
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
      { status: 503, headers: responseHeaders }
    );
  }

  const globalEmailBudget = await checkGlobalEmailBudget();
  if (!globalEmailBudget.allowed) {
    return NextResponse.json(
      {
        ok: false,
        messageKey: "rateLimited",
        retryAfterSeconds: globalEmailBudget.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          ...buildRateLimitHeaders(globalEmailBudget),
        },
      }
    );
  }

  const name = stripControlChars(parsed.data.name);
  const email = stripControlChars(parsed.data.email);
  const organization = stripControlChars(parsed.data.organization);
  const purposeLabel = stripControlChars(PURPOSE_LABELS[parsed.data.purpose]);
  const cvLanguage = stripControlChars(parsed.data.cvLanguage);
  const locale = stripControlChars(parsed.data.locale);
  const emailSubject = stripControlChars(
    `[CV Access Request] ${organization} — ${name} (${cvLanguage})`
  );

  try {
    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: receiverEmail,
      replyTo: email,
      subject: emailSubject,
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
      html: buildCvRequestEmailHtml({
        name,
        email,
        organization,
        purposeLabel,
        cvLanguage,
        locale,
      }),
    });

    if (error) {
      return NextResponse.json(
        { ok: false, messageKey: "sendFailed" },
        { status: 502, headers: responseHeaders }
      );
    }

    return NextResponse.json(
      { ok: true, messageKey: "successSent" },
      { status: 200, headers: responseHeaders }
    );
  } catch {
    return NextResponse.json(
      { ok: false, messageKey: "sendFailed" },
      { status: 502, headers: responseHeaders }
    );
  }
}
