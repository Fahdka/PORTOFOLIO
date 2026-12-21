import { NextResponse, type NextRequest } from "next/server";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";

export async function GET(request: NextRequest) {
  const siteSettings = await getSiteSettings();
  const isEnabled =
    siteSettings.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";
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
  const prefilledMessage = siteSettings.whatsappDefaultMessage[locale];

  const destination = new URL(`https://wa.me/${sanitizedNumber}`);
  destination.searchParams.set("text", prefilledMessage);

  return NextResponse.redirect(destination, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
