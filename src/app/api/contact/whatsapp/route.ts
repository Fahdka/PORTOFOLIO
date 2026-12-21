import { NextResponse, type NextRequest } from "next/server";
import { SITE_SETTINGS } from "@/data/profile";
import type { AppLocale } from "@/i18n/routing";

export async function GET(request: NextRequest) {
  const isEnabled = process.env.ENABLE_WHATSAPP_BUTTON !== "false";
  const rawNumber = process.env.WHATSAPP_NUMBER ?? "";
  const sanitizedNumber = rawNumber.replace(/\D/g, "");

  if (!isEnabled || !sanitizedNumber) {
    return NextResponse.json(
      {
        error: "WhatsApp direct link is currently unavailable.",
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const localeParam = request.nextUrl.searchParams.get("locale");
  const locale: AppLocale = localeParam === "id" ? "id" : "en";
  const prefilledMessage = SITE_SETTINGS.whatsappDefaultMessage[locale];

  const destination = new URL(`https://wa.me/${sanitizedNumber}`);
  destination.searchParams.set("text", prefilledMessage);

  return NextResponse.redirect(destination, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
