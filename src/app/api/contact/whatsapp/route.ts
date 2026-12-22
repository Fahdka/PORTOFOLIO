import { NextResponse, type NextRequest } from "next/server";
import {
  findServiceById,
  findStageById,
  findTimelineById,
} from "@/data/services";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/types/portfolio";

const MAX_TOPICS = 4;
const MAX_NOTE_LENGTH = 140;
const MAX_MESSAGE_LENGTH = 600;

function sanitizeNote(raw: string | null): string {
  if (!raw) return "";
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NOTE_LENGTH);
}

function buildContextualMessage(
  searchParams: URLSearchParams,
  locale: AppLocale,
  fallbackMessage: string
): string {
  const contextParam = searchParams.get("context")?.trim().toLowerCase();
  const rawTopics = searchParams.get("topics") ?? "";
  const rawStage = searchParams.get("stage")?.trim() ?? "";
  const rawTimeline = searchParams.get("timeline")?.trim() ?? "";
  const cleanNote = sanitizeNote(searchParams.get("note"));

  const topicLabels: string[] = [];
  const seenIds = new Set<string>();

  for (const part of rawTopics.split(",")) {
    const id = part.trim().toLowerCase();
    if (!id || seenIds.has(id)) continue;
    const service = findServiceById(id);
    if (!service) continue;
    seenIds.add(id);
    topicLabels.push(localize(service.title, locale));
    if (topicLabels.length >= MAX_TOPICS) break;
  }

  const stage = findStageById(rawStage.toLowerCase());
  const timeline = findTimelineById(rawTimeline.toLowerCase());

  const hasContextualData =
    contextParam === "services" ||
    topicLabels.length > 0 ||
    Boolean(stage) ||
    Boolean(timeline);

  if (!hasContextualData) {
    return fallbackMessage;
  }

  const lines: string[] = [
    locale === "id"
      ? "Halo Fahd, saya melihat halaman layanan di fahdka.my.id dan ingin berdiskusi proyek:"
      : "Hi Fahd, I saw your services page at fahdka.my.id and would like to discuss a project:",
  ];

  if (topicLabels.length > 0) {
    lines.push(
      `${locale === "id" ? "Layanan" : "Services"}: ${topicLabels.join(", ")}`
    );
  }
  if (stage) {
    lines.push(
      `${locale === "id" ? "Tahap" : "Stage"}: ${localize(stage.label, locale)}`
    );
  }
  if (timeline) {
    lines.push(
      `${locale === "id" ? "Timeline" : "Timeline"}: ${localize(timeline.label, locale)}`
    );
  }
  if (cleanNote) {
    lines.push(`${locale === "id" ? "Catatan" : "Note"}: ${cleanNote}`);
  }

  return lines.join("\n").slice(0, MAX_MESSAGE_LENGTH);
}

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
  const prefilledMessage = buildContextualMessage(
    request.nextUrl.searchParams,
    locale,
    siteSettings.whatsappDefaultMessage[locale]
  );

  const destination = new URL(`https://wa.me/${sanitizedNumber}`);
  destination.searchParams.set("text", prefilledMessage);

  return NextResponse.redirect(destination, {
    status: 302,
    headers: { "Cache-Control": "no-store" },
  });
}
