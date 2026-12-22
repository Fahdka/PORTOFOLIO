import { NextResponse, type NextRequest } from "next/server";
import {
  findServiceById,
  findStageById,
  findTimelineById,
} from "@/data/services";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { buildRateLimitHeaders, checkRateLimit } from "@/lib/rate-limit";
import { stripControlChars } from "@/lib/sanitize";
import { localize } from "@/types/portfolio";

const MAX_TOPICS = 4;
const MAX_NOTE_LENGTH = 140;
const MAX_MESSAGE_LENGTH = 600;
const VALID_PHONE_RE = /^\d{7,15}$/;
const ALLOWED_QUERY_PARAMS = new Set([
  "context",
  "topics",
  "stage",
  "timeline",
  "note",
  "locale",
]);

function extractAllowedParams(source: URLSearchParams): URLSearchParams {
  const filtered = new URLSearchParams();
  for (const key of ALLOWED_QUERY_PARAMS) {
    const value = source.get(key);
    if (value !== null) {
      filtered.set(key, value);
    }
  }
  return filtered;
}

function sanitizeNote(raw: string | null): string {
  if (!raw) return "";
  return stripControlChars(raw)
    .replace(/[<>]/g, "")
    .slice(0, MAX_NOTE_LENGTH);
}

function buildContextualMessage(
  searchParams: URLSearchParams,
  locale: AppLocale,
  fallbackMessage: string
): string {
  const safeFallback = stripControlChars(fallbackMessage, {
    preserveNewlines: true,
  }).slice(0, MAX_MESSAGE_LENGTH);

  const contextParam = stripControlChars(
    searchParams.get("context") ?? ""
  ).toLowerCase();
  const rawTopics = stripControlChars(searchParams.get("topics") ?? "");
  const rawStage = stripControlChars(
    searchParams.get("stage") ?? ""
  ).toLowerCase();
  const rawTimeline = stripControlChars(
    searchParams.get("timeline") ?? ""
  ).toLowerCase();
  const cleanNote = sanitizeNote(searchParams.get("note"));

  const topicLabels: string[] = [];
  const seenIds = new Set<string>();

  for (const part of rawTopics.split(",")) {
    const id = part.trim().toLowerCase();
    if (!id || seenIds.has(id)) continue;
    const service = findServiceById(id);
    if (!service) continue;
    seenIds.add(id);
    topicLabels.push(stripControlChars(localize(service.title, locale)));
    if (topicLabels.length >= MAX_TOPICS) break;
  }

  const stage = findStageById(rawStage);
  const timeline = findTimelineById(rawTimeline);

  const hasContextualData =
    contextParam === "services" ||
    topicLabels.length > 0 ||
    Boolean(stage) ||
    Boolean(timeline);

  if (!hasContextualData) {
    return safeFallback;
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
      `${locale === "id" ? "Tahap" : "Stage"}: ${stripControlChars(localize(stage.label, locale))}`
    );
  }
  if (timeline) {
    lines.push(
      `${locale === "id" ? "Timeline" : "Timeline"}: ${stripControlChars(localize(timeline.label, locale))}`
    );
  }
  if (cleanNote) {
    lines.push(`${locale === "id" ? "Catatan" : "Note"}: ${cleanNote}`);
  }

  return lines.join("\n").slice(0, MAX_MESSAGE_LENGTH);
}

export async function GET(request: NextRequest) {
  const rateLimit = await checkRateLimit("whatsapp", request.headers);
  const responseHeaders = {
    "Cache-Control": "no-store",
    ...buildRateLimitHeaders(rateLimit),
  };

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many WhatsApp redirect requests. Please try again later.",
        retryAfterSeconds: rateLimit.retryAfterSeconds,
      },
      {
        status: 429,
        headers: responseHeaders,
      }
    );
  }

  const siteSettings = await getSiteSettings();
  const isEnabled =
    siteSettings.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";
  const rawNumber = process.env.WHATSAPP_NUMBER ?? "";
  const sanitizedNumber = rawNumber.replace(/\D/g, "");

  if (!isEnabled || !VALID_PHONE_RE.test(sanitizedNumber)) {
    return NextResponse.json(
      {
        error: "WhatsApp direct link is currently unavailable.",
      },
      {
        status: 503,
        headers: responseHeaders,
      }
    );
  }

  const allowedParams = extractAllowedParams(request.nextUrl.searchParams);
  const localeParam = allowedParams.get("locale");
  const locale: AppLocale = localeParam === "id" ? "id" : "en";
  const prefilledMessage = buildContextualMessage(
    allowedParams,
    locale,
    siteSettings.whatsappDefaultMessage[locale]
  );

  // Target redirect is strictly pinned to https://wa.me/<sanitizedServerPhone>
  const destination = new URL(`https://wa.me/${sanitizedNumber}`);
  destination.searchParams.set("text", prefilledMessage);

  if (
    destination.origin !== "https://wa.me" ||
    destination.pathname !== `/${sanitizedNumber}`
  ) {
    return NextResponse.json(
      {
        error: "Unable to construct verified WhatsApp redirect.",
      },
      {
        status: 500,
        headers: responseHeaders,
      }
    );
  }

  return NextResponse.redirect(destination, {
    status: 302,
    headers: responseHeaders,
  });
}
