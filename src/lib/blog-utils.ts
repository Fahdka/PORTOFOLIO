import type { AppLocale } from "@/i18n/routing";
import type {
  BlogHeading,
  BlogPortableTextNode,
  PortableTextTextBlock,
} from "@/types/portfolio";

export function slugifyHeading(text: string): string {
  const normalized = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  return normalized.length > 0 ? normalized : "section";
}

export function extractBlockPlainText(block: PortableTextTextBlock): string {
  if (!Array.isArray(block.children)) return "";
  return block.children
    .map((child) => (typeof child.text === "string" ? child.text : ""))
    .join("")
    .trim();
}

function collectHeadingEntries(blocks: readonly BlogPortableTextNode[]): {
  headings: BlogHeading[];
  idMap: Map<string, string>;
} {
  const headings: BlogHeading[] = [];
  const idMap = new Map<string, string>();
  const slugCounts = new Map<string, number>();

  for (const node of blocks) {
    if (node._type !== "block") continue;
    if (node.style !== "h2" && node.style !== "h3") continue;

    const text = extractBlockPlainText(node);
    if (!text) continue;

    const baseSlug = slugifyHeading(text);
    const seen = slugCounts.get(baseSlug) ?? 0;
    const nextCount = seen + 1;
    slugCounts.set(baseSlug, nextCount);

    const uniqueId = seen === 0 ? baseSlug : `${baseSlug}-${nextCount}`;
    const level: 2 | 3 = node.style === "h3" ? 3 : 2;

    headings.push({
      id: uniqueId,
      text,
      level,
    });
    idMap.set(node._key, uniqueId);
  }

  return { headings, idMap };
}

export function extractHeadings(
  blocks: readonly BlogPortableTextNode[]
): BlogHeading[] {
  return collectHeadingEntries(blocks).headings;
}

export function buildHeadingIdMap(
  blocks: readonly BlogPortableTextNode[]
): Map<string, string> {
  return collectHeadingEntries(blocks).idMap;
}

export function formatPublishedDate(iso: string, locale: AppLocale): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return iso;
  }

  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
