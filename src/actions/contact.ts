"use server";

import { Resend } from "resend";
import { z } from "zod";

export type ContactFieldErrorKey =
  | "nameMin"
  | "emailInvalid"
  | "subjectMin"
  | "messageMin";

export type ContactMessageKey =
  | "successSent"
  | "validationError"
  | "turnstileFailed"
  | "devNotConfigured"
  | "serviceUnavailable"
  | "sendFailed";

export interface ContactActionState {
  status: "idle" | "success" | "error";
  messageKey?: ContactMessageKey;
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

interface TurnstileVerifyResponse {
  success: boolean;
}

async function verifyTurnstileToken(token: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    return process.env.NODE_ENV !== "production";
  }

  if (!token) {
    return false;
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });

    const response = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      }
    );

    if (!response.ok) {
      return false;
    }

    const result = (await response.json()) as TurnstileVerifyResponse;
    return result.success === true;
  } catch {
    return false;
  }
}

export async function submitContactAction(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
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
      status: "success",
      messageKey: "successSent",
    };
  }

  const parsed = contactSchema.safeParse(rawInput);

  if (!parsed.success) {
    const flattened = z.flattenError(parsed.error).fieldErrors;
    return {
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
  const isHuman = await verifyTurnstileToken(turnstileToken);

  if (!isHuman) {
    return {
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
      status: "error",
      messageKey:
        process.env.NODE_ENV === "production"
          ? "serviceUnavailable"
          : "devNotConfigured",
    };
  }

  try {
    const resend = new Resend(resendApiKey);
    const { name, email, subject, message } = parsed.data;

    const { error } = await resend.emails.send({
      from: fromEmail,
      to: receiverEmail,
      replyTo: email,
      subject: `[fahdka.my.id] ${subject}`,
      text: [
        `New portfolio message from ${name} (${email})`,
        "",
        `Subject: ${subject}`,
        "",
        "Message:",
        message,
      ].join("\n"),
    });

    if (error) {
      return {
        status: "error",
        messageKey: "sendFailed",
      };
    }

    return {
      status: "success",
      messageKey: "successSent",
    };
  } catch {
    return {
      status: "error",
      messageKey: "sendFailed",
    };
  }
}
