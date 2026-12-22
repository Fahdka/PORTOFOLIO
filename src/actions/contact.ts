"use server";

import { headers } from "next/headers";
import { Resend } from "resend";
import { z } from "zod";
import {
  checkGlobalEmailBudget,
  checkRateLimit,
  getClientIpForTurnstile,
} from "@/lib/rate-limit";
import { escapeHtml, stripControlChars } from "@/lib/sanitize";
import { verifyTurnstileToken } from "@/lib/turnstile";

export type ContactFieldErrorKey =
  | "nameMin"
  | "emailInvalid"
  | "subjectMin"
  | "messageMin";

export type ContactMessageKey =
  | "successSent"
  | "validationError"
  | "turnstileFailed"
  | "rateLimited"
  | "devNotConfigured"
  | "serviceUnavailable"
  | "sendFailed";

export interface ContactActionState {
  ok?: boolean;
  status: "idle" | "success" | "error";
  messageKey?: ContactMessageKey;
  retryAfterSeconds?: number;
  fieldErrors?: Partial<
    Record<"name" | "email" | "subject" | "message", ContactFieldErrorKey>
  >;
}

const contactSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(100, "nameMin"),
  email: z.email("emailInvalid").max(160, "emailInvalid"),
  subject: z.string().trim().min(3, "subjectMin").max(140, "subjectMin"),
  message: z.string().trim().min(10, "messageMin").max(2000, "messageMin"),
  companyWebsite: z.string().optional(),
});

function buildContactEmailHtml(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safeSubject = escapeHtml(params.subject);
  const safeMessage = escapeHtml(params.message).replace(/\n/g, "<br />");

  return [
    '<!doctype html><html lang="en"><body style="font-family:Inter,system-ui,-apple-system,sans-serif;color:#0f172a;line-height:1.6;">',
    '<h2 style="margin:0 0 12px;font-size:18px;">New portfolio message from fahdka.my.id</h2>',
    `<p style="margin:0 0 6px;"><strong>Name:</strong> ${safeName}</p>`,
    `<p style="margin:0 0 6px;"><strong>Email:</strong> ${safeEmail}</p>`,
    `<p style="margin:0 0 16px;"><strong>Subject:</strong> ${safeSubject}</p>`,
    '<div style="padding:12px 14px;border:1px solid #e2e8f0;border-radius:8px;background:#f8fafc;">',
    `<p style="margin:0;">${safeMessage}</p>`,
    "</div>",
    "</body></html>",
  ].join("");
}

export async function submitContactAction(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  const requestHeaders = await headers();
  const rateLimit = await checkRateLimit("contact", requestHeaders);

  if (!rateLimit.allowed) {
    return {
      ok: false,
      status: "error",
      messageKey: "rateLimited",
      retryAfterSeconds: rateLimit.retryAfterSeconds,
    };
  }

  const rawInput = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
    companyWebsite: String(formData.get("companyWebsite") ?? "").trim(),
  };

  // Honeypot: silently return success for automated bots
  if (rawInput.companyWebsite.length > 0) {
    return {
      ok: true,
      status: "success",
      messageKey: "successSent",
    };
  }

  const parsed = contactSchema.safeParse(rawInput);

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error).fieldErrors;
    return {
      ok: false,
      status: "error",
      messageKey: "validationError",
      fieldErrors: {
        name: flattened.name?.[0] as ContactFieldErrorKey | undefined,
        email: flattened.email?.[0] as ContactFieldErrorKey | undefined,
        subject: flattened.subject?.[0] as ContactFieldErrorKey | undefined,
        message: flattened.message?.[0] as ContactFieldErrorKey | undefined,
      },
    };
  }

  const turnstileToken = String(
    formData.get("cf-turnstile-response") ?? ""
  ).trim();
  const isHuman = await verifyTurnstileToken(
    turnstileToken,
    getClientIpForTurnstile(requestHeaders)
  );

  if (!isHuman) {
    return {
      ok: false,
      status: "error",
      messageKey: "turnstileFailed",
    };
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL;
  const fromEmail =
    process.env.RESEND_FROM_EMAIL || "Portfolio Contact <onboarding@resend.dev>";

  if (!resendApiKey || !receiverEmail) {
    return {
      ok: false,
      status: "error",
      messageKey:
        process.env.NODE_ENV === "production"
          ? "serviceUnavailable"
          : "devNotConfigured",
    };
  }

  const globalEmailBudget = await checkGlobalEmailBudget();
  if (!globalEmailBudget.allowed) {
    return {
      ok: false,
      status: "error",
      messageKey: "rateLimited",
      retryAfterSeconds: globalEmailBudget.retryAfterSeconds,
    };
  }

  try {
    const resend = new Resend(resendApiKey);
    const name = stripControlChars(parsed.data.name);
    const email = stripControlChars(parsed.data.email);
    const subject = stripControlChars(parsed.data.subject);
    const message = stripControlChars(parsed.data.message, {
      preserveNewlines: true,
    });
    const emailSubject = stripControlChars(`[fahdka.my.id] ${subject}`);

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: receiverEmail,
      replyTo: email,
      subject: emailSubject,
      text: [
        `New portfolio message from ${name} (${email})`,
        "",
        `Subject: ${subject}`,
        "",
        "Message:",
        message,
      ].join("\n"),
      html: buildContactEmailHtml({ name, email, subject, message }),
    });

    if (error) {
      return {
        ok: false,
        status: "error",
        messageKey: "sendFailed",
      };
    }

    return {
      ok: true,
      status: "success",
      messageKey: "successSent",
    };
  } catch {
    return {
      ok: false,
      status: "error",
      messageKey: "sendFailed",
    };
  }
}
