import { cacheLife, cacheTag } from "next/cache";
import type { SanityImageSource } from "@sanity/image-url";
import { CERTIFICATIONS } from "@/data/certifications";
import { EXPERIENCES } from "@/data/experiences";
import { BLOG_CATEGORIES, BLOG_POSTS } from "@/data/posts";
import { SITE_SETTINGS, SKILL_GROUPS } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { sanityClient } from "@/sanity/lib/client";
import { urlForImage } from "@/sanity/lib/image";
import { buildFigmaEmbedUrl, sanitizeHttpUrl } from "@/lib/media-embed";
import {
  BLOG_CATEGORIES_QUERY,
  CERTIFICATIONS_QUERY,
  EXPERIENCES_QUERY,
  POST_BY_SLUG_QUERY,
  POSTS_QUERY,
  PROJECT_BY_SLUG_QUERY,
  PROJECTS_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/sanity/lib/queries";
import type {
  ArchitectureDecision,
  BlogCategory,
  BlogCategoryAccent,
  BlogPortableTextNode,
  BlogPost,
  BlogPostStatus,
  CertificationCategory,
  CertificationItem,
  DeploymentStatus,
  ExperienceCategory,
  ExperienceItem,
  Localized,
  PortableTextMarkDef,
  PortableTextSpan,
  PortableTextTextBlock,
  ProjectArchitectureLayer,
  ProjectArchitecturePreview,
  ProjectCaseStudy,
  ProjectDownloadItem,
  ProjectDownloadKind,
  ProjectGalleryImage,
  ProjectMetric,
  ProjectShowcaseItem,
  SiteSettingsData,
  SkillDomain,
  SkillGroup,
  SkillTier,
  SocialLink,
  SolutionSurface,
} from "@/types/portfolio";

type RawLocalizedString = {
  en?: string | null;
  id?: string | null;
} | null;

type RawPortableTextSpan = {
  _type?: string;
  text?: string;
};

type RawPortableTextBlock = {
  _type?: string;
  children?: RawPortableTextSpan[];
};

type RawLocalizedBlockContent = {
  en?: RawPortableTextBlock[] | null;
  id?: RawPortableTextBlock[] | null;
} | null;

type RawImageWithAlt = {
  asset?: { _ref?: string; _type?: string } | null;
  alt?: RawLocalizedString;
  caption?: RawLocalizedString;
} | null;

type RawSkillGroup = {
  _key?: string;
  tier?: string | null;
  domain?: string | null;
  label?: RawLocalizedString;
  items?: (string | null)[] | null;
};

type RawSocialLink = {
  platform?: string | null;
  label?: string | null;
  handle?: string | null;
  url?: string | null;
  priority?: string | null;
};

type RawSiteSettings = {
  ownerName?: string | null;
  monogram?: string | null;
  location?: RawLocalizedString;
  availabilityStatus?: RawLocalizedString;
  isAvailable?: boolean | null;
  heroHeadline?: string | null;
  heroBadge?: RawLocalizedString;
  heroSubheadline?: RawLocalizedString;
  aboutBio?: RawLocalizedBlockContent;
  statusHighlights?: RawLocalizedString[] | null;
  profileImage?: RawImageWithAlt;
  publicEmail?: string | null;
  showPublicEmail?: boolean | null;
  whatsappDefaultMessage?: RawLocalizedString;
  showWhatsappButton?: boolean | null;
  socialLinks?: RawSocialLink[] | null;
  cvFileIdUrl?: string | null;
  cvFileEnUrl?: string | null;
  showCvButton?: boolean | null;
  cvPlaceholderNote?: RawLocalizedString;
  skillGroups?: RawSkillGroup[] | null;
} | null;

type RawProjectMetric = {
  value?: string | null;
  label?: RawLocalizedString;
  detail?: RawLocalizedString;
};

type RawSolutionSurface = {
  _key?: string;
  badge?: RawLocalizedString;
  title?: RawLocalizedString;
  summary?: RawLocalizedString;
  highlights?: RawLocalizedString[] | null;
};

type RawArchitectureDecision = {
  title?: RawLocalizedString;
  description?: RawLocalizedString;
};

type RawDiagramLayer = {
  _key?: string;
  label?: string | null;
  detail?: RawLocalizedString;
};

type RawPreviewDiagram = {
  eyebrow?: RawLocalizedString;
  title?: RawLocalizedString;
  layers?: RawDiagramLayer[] | null;
  footerMeta?: RawLocalizedString;
} | null;

type RawProjectDownload = {
  _key?: string;
  label?: RawLocalizedString;
  kind?: string | null;
  platform?: string | null;
  version?: string | null;
  fileSize?: string | null;
  externalUrl?: string | null;
  fileUrl?: string | null;
  sha256?: string | null;
};

type RawProjectShowcaseItem = {
  _key?: string;
  _type?: string | null;
  title?: RawLocalizedString;
  alt?: RawLocalizedString;
  caption?: RawLocalizedString;
  image?: RawImageWithAlt;
  videoUrl?: string | null;
  videoFileUrl?: string | null;
  poster?: RawImageWithAlt;
  audioUrl?: string | null;
  audioFileUrl?: string | null;
  figmaUrl?: string | null;
};

type RawProject = {
  _id?: string;
  indexNumber?: string | null;
  slug?: string | null;
  title?: RawLocalizedString;
  shortTitle?: RawLocalizedString;
  tagline?: RawLocalizedString;
  featured?: boolean | null;
  order?: number | null;
  year?: string | null;
  role?: RawLocalizedString;
  teamContext?: RawLocalizedString;
  deploymentStatus?: string | null;
  deploymentNote?: RawLocalizedString;
  liveUrl?: string | null;
  repoUrl?: string | null;
  isPrivateRepo?: boolean | null;
  coverImage?: RawImageWithAlt;
  gallery?: RawImageWithAlt[] | null;
  downloads?: RawProjectDownload[] | null;
  showcaseItems?: RawProjectShowcaseItem[] | null;
  techStack?: (string | null)[] | null;
  metrics?: RawProjectMetric[] | null;
  problem?: RawLocalizedBlockContent;
  solution?: RawLocalizedBlockContent;
  solutionSurfaces?: RawSolutionSurface[] | null;
  architectureDecisions?: RawArchitectureDecision[] | null;
  outcomes?: RawLocalizedBlockContent;
  previewDiagram?: RawPreviewDiagram;
} | null;

type RawExperience = {
  _id?: string;
  category?: string | null;
  title?: RawLocalizedString;
  organization?: string | null;
  location?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  periodLabel?: RawLocalizedString;
  isCurrent?: boolean | null;
  highlights?: RawLocalizedString[] | null;
  order?: number | null;
};

type RawCertification = {
  _id?: string;
  title?: RawLocalizedString;
  issuer?: string | null;
  category?: string | null;
  issueDate?: string | null;
  expiryDate?: string | null;
  summary?: RawLocalizedString;
  certificateImage?: RawImageWithAlt;
  credentialUrl?: string | null;
  credentialId?: string | null;
  featured?: boolean | null;
  order?: number | null;
};

type RawBlogCategory = {
  _id?: string;
  slug?: string | null;
  title?: RawLocalizedString;
  description?: RawLocalizedString;
  accentColor?: string | null;
} | null;

type RawRichMarkDef = {
  _key?: string;
  _type?: string;
  href?: string | null;
  openInNewTab?: boolean | null;
};

type RawRichSpan = {
  _type?: string;
  _key?: string;
  text?: string | null;
  marks?: string[] | null;
};

type RawRichBlockNode = {
  _type?: string;
  _key?: string;
  style?: string | null;
  listItem?: string | null;
  level?: number | null;
  markDefs?: RawRichMarkDef[] | null;
  children?: RawRichSpan[] | null;
  language?: string | null;
  filename?: string | null;
  code?: string | null;
  asset?: { _ref?: string; _type?: string } | null;
  alt?: string | null;
  caption?: string | null;
  imageUrl?: string | null;
  imageDimensions?: { width?: number | null; height?: number | null } | null;
};

type RawBlogPost = {
  _id?: string;
  slug?: string | null;
  title?: RawLocalizedString;
  status?: string | null;
  featured?: boolean | null;
  publishedAt?: string | null;
  tags?: (string | null)[] | null;
  coverImage?: RawImageWithAlt;
  excerpt?: RawLocalizedString;
  body?: {
    en?: RawRichBlockNode[] | null;
    id?: RawRichBlockNode[] | null;
  } | null;
  category?: RawBlogCategory;
} | null;

const VALID_CATEGORY_ACCENTS = new Set<BlogCategoryAccent>([
  "blue",
  "gold",
  "neutral",
]);

const VALID_TEXT_STYLES = new Set<NonNullable<PortableTextTextBlock["style"]>>([
  "normal",
  "h2",
  "h3",
  "h4",
  "blockquote",
]);

const VALID_DEPLOYMENT_STATUSES = new Set<DeploymentStatus>([
  "live",
  "maintenance",
  "demo_on_request",
  "internal",
]);

const VALID_DOWNLOAD_KINDS = new Set<ProjectDownloadKind>([
  "apk",
  "desktop",
  "web",
  "archive",
  "document",
]);

const VALID_EXPERIENCE_CATEGORIES = new Set<ExperienceCategory>([
  "education",
  "organization",
  "work",
]);

const VALID_CERTIFICATION_CATEGORIES = new Set<CertificationCategory>([
  "web_engineering",
  "ai_ml",
  "cloud_devops",
  "language_general",
]);

const VALID_SKILL_TIERS = new Set<SkillTier>(["core", "exploring"]);

const VALID_SKILL_DOMAINS = new Set<SkillDomain>([
  "frontend",
  "backend",
  "database",
  "infra",
  "modern_web",
  "ai_cloud",
]);

const VALID_SOCIAL_PLATFORMS = new Set<SocialLink["platform"]>([
  "github",
  "linkedin",
  "instagram",
  "x",
  "other",
]);

const MONTHS_EN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const MONTHS_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
] as const;

function nonEmptyString(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function resolveLocalized(
  raw: RawLocalizedString | undefined,
  fallback: Localized<string>
): Localized<string> {
  const rawEn = nonEmptyString(raw?.en);
  const rawId = nonEmptyString(raw?.id);
  return {
    en: rawEn ?? rawId ?? fallback.en,
    id: rawId ?? rawEn ?? fallback.id,
  };
}

function resolveOptionalLocalized(
  raw: RawLocalizedString | undefined
): Localized<string> | undefined {
  const rawEn = nonEmptyString(raw?.en);
  const rawId = nonEmptyString(raw?.id);
  if (!rawEn && !rawId) return undefined;
  return {
    en: rawEn ?? rawId ?? "",
    id: rawId ?? rawEn ?? "",
  };
}

function extractParagraphs(
  blocks: RawPortableTextBlock[] | null | undefined
): string[] {
  if (!Array.isArray(blocks)) return [];
  const paragraphs: string[] = [];

  for (const block of blocks) {
    if (block?._type !== "block" || !Array.isArray(block.children)) continue;
    const text = block.children
      .map((child) => (typeof child?.text === "string" ? child.text : ""))
      .join("")
      .trim();
    if (text.length > 0) {
      paragraphs.push(text);
    }
  }

  return paragraphs;
}

function resolveLocalizedParagraphs(
  raw: RawLocalizedBlockContent | undefined,
  fallback: Localized<string[]>
): Localized<string[]> {
  const en = extractParagraphs(raw?.en);
  const id = extractParagraphs(raw?.id);
  return {
    en: en.length > 0 ? en : id.length > 0 ? id : fallback.en,
    id: id.length > 0 ? id : en.length > 0 ? en : fallback.id,
  };
}

function resolveLocalizedStringList(
  raw: RawLocalizedString[] | null | undefined,
  fallback: Localized<string[]>
): Localized<string[]> {
  if (!Array.isArray(raw) || raw.length === 0) return fallback;
  const en: string[] = [];
  const id: string[] = [];

  for (const item of raw) {
    const itemEn = nonEmptyString(item?.en);
    const itemId = nonEmptyString(item?.id);
    if (itemEn || itemId) {
      en.push(itemEn ?? itemId ?? "");
      id.push(itemId ?? itemEn ?? "");
    }
  }

  if (en.length === 0 && id.length === 0) return fallback;
  return { en, id };
}

function formatDateToken(
  token: string | undefined,
  locale: "en" | "id"
): string | undefined {
  if (!token) return undefined;
  const yearMonth = /^(\d{4})-(\d{2})$/.exec(token);
  if (yearMonth) {
    const year = yearMonth[1];
    const monthIndex = Number.parseInt(yearMonth[2], 10) - 1;
    const table = locale === "id" ? MONTHS_ID : MONTHS_EN;
    const monthName = table[monthIndex];
    if (monthName) {
      return `${monthName} ${year}`;
    }
  }
  return token;
}

function formatExperiencePeriod(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
  isCurrent: boolean,
  periodLabel: RawLocalizedString | undefined
): Localized<string> {
  const override = resolveOptionalLocalized(periodLabel);
  if (override) return override;

  const start = nonEmptyString(startDate);
  const end = nonEmptyString(endDate);

  const startEn = formatDateToken(start, "en");
  const startId = formatDateToken(start, "id");
  const endEn = formatDateToken(end, "en");
  const endId = formatDateToken(end, "id");

  if (startEn && isCurrent && !endEn) {
    return {
      en: `${startEn} – Present`,
      id: `${startId ?? startEn} – Sekarang`,
    };
  }

  if (startEn && endEn) {
    return {
      en: `${startEn} – ${endEn}`,
      id: `${startId ?? startEn} – ${endId ?? endEn}`,
    };
  }

  if (startEn) {
    return {
      en: startEn,
      id: startId ?? startEn,
    };
  }

  return {
    en: isCurrent ? "Current" : "Completed",
    id: isCurrent ? "Aktif" : "Selesai",
  };
}

function mapSocialLinks(
  rawLinks: RawSocialLink[] | null | undefined
): SocialLink[] {
  if (!Array.isArray(rawLinks) || rawLinks.length === 0) {
    return SITE_SETTINGS.socialLinks;
  }

  const mapped: SocialLink[] = [];

  for (const raw of rawLinks) {
    const url = sanitizeHttpUrl(raw?.url);
    const label = nonEmptyString(raw?.label);
    const handle = nonEmptyString(raw?.handle);
    if (!url || !label || !handle) continue;

    const platformRaw = raw?.platform ?? "other";
    const platform = VALID_SOCIAL_PLATFORMS.has(
      platformRaw as SocialLink["platform"]
    )
      ? (platformRaw as SocialLink["platform"])
      : "other";

    mapped.push({
      platform,
      label,
      handle,
      url,
      priority: raw?.priority === "secondary" ? "secondary" : "primary",
    });
  }

  return mapped.length > 0 ? mapped : SITE_SETTINGS.socialLinks;
}

function mapSkillGroups(
  rawGroups: RawSkillGroup[] | null | undefined
): SkillGroup[] | undefined {
  if (!Array.isArray(rawGroups) || rawGroups.length === 0) {
    return undefined;
  }

  const mapped: SkillGroup[] = [];

  for (let index = 0; index < rawGroups.length; index += 1) {
    const raw = rawGroups[index];
    const items = Array.isArray(raw?.items)
      ? raw.items
          .map((item) => nonEmptyString(item))
          .filter((item): item is string => Boolean(item))
      : [];
    if (items.length === 0) continue;

    const tierRaw = raw?.tier ?? "core";
    const tier: SkillTier = VALID_SKILL_TIERS.has(tierRaw as SkillTier)
      ? (tierRaw as SkillTier)
      : "core";

    const domainRaw = raw?.domain ?? "frontend";
    const domain: SkillDomain = VALID_SKILL_DOMAINS.has(
      domainRaw as SkillDomain
    )
      ? (domainRaw as SkillDomain)
      : "frontend";

    mapped.push({
      id: nonEmptyString(raw?._key) ?? `skill-group-${index + 1}`,
      tier,
      domain,
      label: resolveLocalized(raw?.label, {
        en: domain.toUpperCase(),
        id: domain.toUpperCase(),
      }),
      items,
    });
  }

  return mapped.length > 0 ? mapped : undefined;
}

function defaultPreviewDiagram(title: Localized<string>): ProjectArchitecturePreview {
  return {
    eyebrow: {
      en: "SYSTEM BLUEPRINT",
      id: "CETAK BIRU SISTEM",
    },
    title,
    layers: [
      {
        id: "client",
        label: "INTERFACE LAYER",
        detail: {
          en: "Typed responsive UI & interactive flows",
          id: "Antarmuka responsif bertipe ketat & alur interaktif",
        },
      },
      {
        id: "api",
        label: "APPLICATION & API LAYER",
        detail: {
          en: "Validated domain logic & secure server endpoints",
          id: "Logika domain tervalidasi & endpoint server aman",
        },
      },
      {
        id: "data",
        label: "DATA & INFRASTRUCTURE",
        detail: {
          en: "Reliable persistence & production deployment",
          id: "Penyimpanan data andal & deployment produksi",
        },
      },
    ],
    footerMeta: {
      en: "Synced from Sanity Studio",
      id: "Disinkronkan dari Sanity Studio",
    },
  };
}

function mapProject(raw: NonNullable<RawProject>): ProjectCaseStudy | null {
  const slug = nonEmptyString(raw.slug);
  if (!slug) return null;

  const localFallback = PROJECTS.find((item) => item.slug === slug);

  const fallbackTitle = localFallback?.title ?? {
    en: slug,
    id: slug,
  };
  const title = resolveLocalized(raw.title, fallbackTitle);

  const shortTitle = resolveLocalized(
    raw.shortTitle,
    localFallback?.shortTitle ?? {
      en: title.en.toUpperCase(),
      id: title.id.toUpperCase(),
    }
  );

  const deploymentStatusRaw = raw.deploymentStatus ?? "";
  const deploymentStatus: DeploymentStatus = VALID_DEPLOYMENT_STATUSES.has(
    deploymentStatusRaw as DeploymentStatus
  )
    ? (deploymentStatusRaw as DeploymentStatus)
    : (localFallback?.deploymentStatus ?? "live");

  const metrics: ProjectMetric[] =
    Array.isArray(raw.metrics) && raw.metrics.length > 0
      ? raw.metrics
          .filter((metric): metric is RawProjectMetric & { value: string } =>
            Boolean(nonEmptyString(metric?.value))
          )
          .map((metric) => ({
            value: metric.value.trim(),
            label: resolveLocalized(metric.label, { en: "Metric", id: "Metrik" }),
            detail: resolveOptionalLocalized(metric.detail),
          }))
      : (localFallback?.metrics ?? []);

  const solutionSurfaces: SolutionSurface[] =
    Array.isArray(raw.solutionSurfaces) && raw.solutionSurfaces.length > 0
      ? raw.solutionSurfaces.map((surface, index) => ({
          id: nonEmptyString(surface?._key) ?? `surface-${index + 1}`,
          badge: resolveLocalized(surface?.badge, {
            en: `SURFACE 0${index + 1}`,
            id: `LAPISAN 0${index + 1}`,
          }),
          title: resolveLocalized(surface?.title, {
            en: `Module ${index + 1}`,
            id: `Modul ${index + 1}`,
          }),
          summary: resolveLocalized(surface?.summary, { en: "", id: "" }),
          highlights: resolveLocalizedStringList(surface?.highlights, {
            en: [],
            id: [],
          }),
        }))
      : (localFallback?.solutionSurfaces ?? []);

  const architectureDecisions: ArchitectureDecision[] =
    Array.isArray(raw.architectureDecisions) &&
    raw.architectureDecisions.length > 0
      ? raw.architectureDecisions.map((decision) => ({
          title: resolveLocalized(decision?.title, {
            en: "Engineering Decision",
            id: "Keputusan Rekayasa",
          }),
          description: resolveLocalized(decision?.description, {
            en: "",
            id: "",
          }),
        }))
      : (localFallback?.architectureDecisions ?? []);

  const rawDiagramLayers: ProjectArchitectureLayer[] = Array.isArray(
    raw.previewDiagram?.layers
  )
    ? raw.previewDiagram.layers
        .filter((layer): layer is RawDiagramLayer & { label: string } =>
          Boolean(nonEmptyString(layer?.label))
        )
        .map((layer, index) => ({
          id: nonEmptyString(layer._key) ?? `layer-${index + 1}`,
          label: layer.label.trim(),
          detail: resolveLocalized(layer.detail, { en: "", id: "" }),
        }))
    : [];

  const previewDiagram: ProjectArchitecturePreview =
    rawDiagramLayers.length > 0
      ? {
          eyebrow: resolveLocalized(raw.previewDiagram?.eyebrow, {
            en: "SYSTEM BLUEPRINT",
            id: "CETAK BIRU SISTEM",
          }),
          title: resolveLocalized(raw.previewDiagram?.title, title),
          layers: rawDiagramLayers,
          footerMeta: resolveLocalized(raw.previewDiagram?.footerMeta, {
            en: "Production Architecture",
            id: "Arsitektur Produksi",
          }),
        }
      : (localFallback?.previewDiagram ?? defaultPreviewDiagram(title));

  const solutionParagraphs = resolveLocalizedParagraphs(raw.solution, {
    en: localFallback ? [localFallback.solutionIntro.en] : [],
    id: localFallback ? [localFallback.solutionIntro.id] : [],
  });

  const coverImage = raw.coverImage?.asset
    ? urlForImage(raw.coverImage as SanityImageSource, {
        width: 1600,
        quality: 85,
      })
    : null;

  const gallery: ProjectGalleryImage[] = Array.isArray(raw.gallery)
    ? raw.gallery
        .map((img): ProjectGalleryImage | null => {
          if (!img?.asset) return null;
          const url = urlForImage(img as SanityImageSource, {
            width: 1400,
            quality: 85,
          });
          if (!url) return null;
          return {
            url,
            alt: resolveOptionalLocalized(img.alt),
            caption: resolveOptionalLocalized(img.caption),
          };
        })
        .filter((item): item is ProjectGalleryImage => item !== null)
    : [];

  const downloads: ProjectDownloadItem[] = Array.isArray(raw.downloads)
    ? raw.downloads
        .map((item, index): ProjectDownloadItem | null => {
          const url =
            sanitizeHttpUrl(item.externalUrl) ?? sanitizeHttpUrl(item.fileUrl);
          if (!url) return null;
          const kindRaw = item.kind ?? "archive";
          const kind: ProjectDownloadKind = VALID_DOWNLOAD_KINDS.has(
            kindRaw as ProjectDownloadKind
          )
            ? (kindRaw as ProjectDownloadKind)
            : "archive";
          return {
            id: nonEmptyString(item._key) ?? `download-${index + 1}`,
            label: resolveLocalized(item.label, {
              en: "Release Download",
              id: "Unduhan Rilis",
            }),
            kind,
            platform: nonEmptyString(item.platform),
            version: nonEmptyString(item.version),
            fileSize: nonEmptyString(item.fileSize),
            url,
            sha256: nonEmptyString(item.sha256),
          };
        })
        .filter((item): item is ProjectDownloadItem => item !== null)
    : [];

  const showcaseItems: ProjectShowcaseItem[] = Array.isArray(raw.showcaseItems)
    ? raw.showcaseItems
        .map((item, index): ProjectShowcaseItem | null => {
          const id = nonEmptyString(item._key) ?? `showcase-${index + 1}`;

          if (item._type === "galleryImage") {
            if (!item.image?.asset) return null;
            const url = urlForImage(item.image as SanityImageSource, {
              width: 1600,
              quality: 85,
            });
            if (!url) return null;
            return {
              id,
              type: "galleryImage",
              url,
              alt: resolveOptionalLocalized(item.alt),
              caption: resolveOptionalLocalized(item.caption),
            };
          }

          if (item._type === "videoShowcase") {
            const videoUrl =
              sanitizeHttpUrl(item.videoUrl) ??
              sanitizeHttpUrl(item.videoFileUrl);
            if (!videoUrl) return null;
            const posterUrl = item.poster?.asset
              ? urlForImage(item.poster as SanityImageSource, {
                  width: 1400,
                  quality: 82,
                })
              : null;
            return {
              id,
              type: "videoShowcase",
              title: resolveLocalized(item.title, {
                en: "Video Walkthrough",
                id: "Video Demo",
              }),
              caption: resolveOptionalLocalized(item.caption),
              videoUrl,
              posterUrl,
            };
          }

          if (item._type === "audioShowcase") {
            const audioUrl =
              sanitizeHttpUrl(item.audioFileUrl) ??
              sanitizeHttpUrl(item.audioUrl);
            if (!audioUrl) return null;
            return {
              id,
              type: "audioShowcase",
              title: resolveLocalized(item.title, {
                en: "Audio Walkthrough",
                id: "Penjelasan Audio",
              }),
              caption: resolveOptionalLocalized(item.caption),
              audioUrl,
            };
          }

          if (item._type === "figmaEmbed") {
            const figma = buildFigmaEmbedUrl(item.figmaUrl);
            if (!figma) return null;
            return {
              id,
              type: "figmaEmbed",
              title: resolveLocalized(item.title, {
                en: "Interactive Prototype",
                id: "Prototipe Interaktif",
              }),
              caption: resolveOptionalLocalized(item.caption),
              shareUrl: figma.shareUrl,
              embedUrl: figma.embedUrl,
            };
          }

          return null;
        })
        .filter((item): item is ProjectShowcaseItem => item !== null)
    : [];

  const techStack = Array.isArray(raw.techStack)
    ? raw.techStack
        .map((item) => nonEmptyString(item))
        .filter((item): item is string => Boolean(item))
    : [];

  return {
    id: nonEmptyString(raw._id) ?? localFallback?.id ?? slug,
    indexNumber:
      nonEmptyString(raw.indexNumber) ?? localFallback?.indexNumber ?? "01",
    slug,
    title,
    shortTitle,
    tagline: resolveLocalized(
      raw.tagline,
      localFallback?.tagline ?? { en: "", id: "" }
    ),
    featured:
      typeof raw.featured === "boolean"
        ? raw.featured
        : (localFallback?.featured ?? false),
    order:
      typeof raw.order === "number" ? raw.order : (localFallback?.order ?? 99),
    year: nonEmptyString(raw.year) ?? localFallback?.year ?? "2026",
    role: resolveLocalized(
      raw.role,
      localFallback?.role ?? {
        en: "Full-Stack Product Engineer",
        id: "Full-Stack Product Engineer",
      }
    ),
    teamContext: resolveLocalized(
      raw.teamContext,
      localFallback?.teamContext ?? {
        en: "Solo Project",
        id: "Proyek Mandiri",
      }
    ),
    deploymentStatus,
    deploymentNote:
      resolveOptionalLocalized(raw.deploymentNote) ??
      localFallback?.deploymentNote,
    liveUrl:
      sanitizeHttpUrl(raw.liveUrl) ??
      sanitizeHttpUrl(localFallback?.liveUrl) ??
      undefined,
    repoUrl:
      sanitizeHttpUrl(raw.repoUrl) ??
      sanitizeHttpUrl(localFallback?.repoUrl) ??
      undefined,
    isPrivateRepo:
      typeof raw.isPrivateRepo === "boolean"
        ? raw.isPrivateRepo
        : (localFallback?.isPrivateRepo ?? false),
    coverImage,
    coverImageAlt: resolveOptionalLocalized(raw.coverImage?.alt),
    gallery: gallery.length > 0 ? gallery : undefined,
    downloads: downloads.length > 0 ? downloads : undefined,
    showcaseItems: showcaseItems.length > 0 ? showcaseItems : undefined,
    techStack: techStack.length > 0 ? techStack : (localFallback?.techStack ?? []),
    metrics,
    problem: resolveLocalizedParagraphs(
      raw.problem,
      localFallback?.problem ?? { en: [], id: [] }
    ),
    solutionIntro: {
      en: solutionParagraphs.en[0] ?? localFallback?.solutionIntro.en ?? "",
      id: solutionParagraphs.id[0] ?? localFallback?.solutionIntro.id ?? "",
    },
    solutionSurfaces,
    architectureDecisions,
    outcomes: resolveLocalizedParagraphs(
      raw.outcomes,
      localFallback?.outcomes ?? { en: [], id: [] }
    ),
    previewDiagram,
  };
}

function mapExperience(
  raw: RawExperience,
  index: number
): ExperienceItem | null {
  const organization = nonEmptyString(raw.organization);
  if (!organization) return null;

  const categoryRaw = raw.category ?? "work";
  const category: ExperienceCategory = VALID_EXPERIENCE_CATEGORIES.has(
    categoryRaw as ExperienceCategory
  )
    ? (categoryRaw as ExperienceCategory)
    : "work";

  const isCurrent = Boolean(raw.isCurrent);

  return {
    id: nonEmptyString(raw._id) ?? `exp-${index + 1}`,
    category,
    title: resolveLocalized(raw.title, {
      en: organization,
      id: organization,
    }),
    organization,
    location: nonEmptyString(raw.location) ?? "Batam, Indonesia",
    period: formatExperiencePeriod(
      raw.startDate,
      raw.endDate,
      isCurrent,
      raw.periodLabel
    ),
    isCurrent,
    highlights: resolveLocalizedStringList(raw.highlights, {
      en: [],
      id: [],
    }),
    order: typeof raw.order === "number" ? raw.order : index + 1,
  };
}

function mapCertification(
  raw: RawCertification,
  index: number
): CertificationItem | null {
  const issuer = nonEmptyString(raw.issuer);
  if (!issuer) return null;

  const categoryRaw = raw.category ?? "language_general";
  const category: CertificationCategory = VALID_CERTIFICATION_CATEGORIES.has(
    categoryRaw as CertificationCategory
  )
    ? (categoryRaw as CertificationCategory)
    : "language_general";

  const issueDateText = nonEmptyString(raw.issueDate) ?? "Verified";
  const expiryDateText = nonEmptyString(raw.expiryDate);

  const certificateImage = raw.certificateImage?.asset
    ? urlForImage(raw.certificateImage as SanityImageSource, {
        width: 1400,
        quality: 85,
      })
    : null;

  return {
    id: nonEmptyString(raw._id) ?? `cert-${index + 1}`,
    title: resolveLocalized(raw.title, {
      en: issuer,
      id: issuer,
    }),
    issuer,
    category,
    issueDate: {
      en: issueDateText,
      id: issueDateText,
    },
    expiryDate: expiryDateText
      ? {
          en: expiryDateText,
          id: expiryDateText,
        }
      : undefined,
    certificateImage,
    credentialUrl: sanitizeHttpUrl(raw.credentialUrl) ?? undefined,
    credentialId: nonEmptyString(raw.credentialId),
    summary: resolveLocalized(raw.summary, {
      en: "",
      id: "",
    }),
    featured: Boolean(raw.featured),
    order: typeof raw.order === "number" ? raw.order : index + 1,
  };
}

export async function getSiteSettings(): Promise<SiteSettingsData> {
  "use cache";
  cacheLife("hours");
  cacheTag("siteSettings");

  if (!sanityClient) {
    return SITE_SETTINGS;
  }

  try {
    const raw = await sanityClient.fetch<RawSiteSettings>(SITE_SETTINGS_QUERY);
    if (!raw) {
      return SITE_SETTINGS;
    }

    const profileImage = raw.profileImage?.asset
      ? urlForImage(raw.profileImage as SanityImageSource, {
          width: 480,
          height: 480,
          quality: 85,
        })
      : null;

    return {
      ownerName: nonEmptyString(raw.ownerName) ?? SITE_SETTINGS.ownerName,
      // Brand monogram is locked to "FK" (fahdka.my.id); CMS value intentionally ignored.
      monogram: SITE_SETTINGS.monogram,
      location: resolveLocalized(raw.location, SITE_SETTINGS.location),
      availabilityStatus: resolveLocalized(
        raw.availabilityStatus,
        SITE_SETTINGS.availabilityStatus
      ),
      isAvailable:
        typeof raw.isAvailable === "boolean"
          ? raw.isAvailable
          : SITE_SETTINGS.isAvailable,
      heroHeadline:
        nonEmptyString(raw.heroHeadline) ?? SITE_SETTINGS.heroHeadline,
      heroBadge: resolveLocalized(raw.heroBadge, SITE_SETTINGS.heroBadge),
      heroSubheadline: resolveLocalized(
        raw.heroSubheadline,
        SITE_SETTINGS.heroSubheadline
      ),
      aboutBio: resolveLocalizedParagraphs(raw.aboutBio, SITE_SETTINGS.aboutBio),
      statusHighlights: resolveLocalizedStringList(
        raw.statusHighlights,
        SITE_SETTINGS.statusHighlights
      ),
      profileImage,
      publicEmail: nonEmptyString(raw.publicEmail),
      showPublicEmail:
        typeof raw.showPublicEmail === "boolean"
          ? raw.showPublicEmail
          : SITE_SETTINGS.showPublicEmail,
      showWhatsappButton:
        typeof raw.showWhatsappButton === "boolean"
          ? raw.showWhatsappButton
          : SITE_SETTINGS.showWhatsappButton,
      whatsappDefaultMessage: resolveLocalized(
        raw.whatsappDefaultMessage,
        SITE_SETTINGS.whatsappDefaultMessage
      ),
      socialLinks: mapSocialLinks(raw.socialLinks),
      cvFileIdUrl: nonEmptyString(raw.cvFileIdUrl) ?? null,
      cvFileEnUrl: nonEmptyString(raw.cvFileEnUrl) ?? null,
      showCvButton:
        typeof raw.showCvButton === "boolean"
          ? raw.showCvButton
          : SITE_SETTINGS.showCvButton,
      cvPlaceholderNote: resolveLocalized(
        raw.cvPlaceholderNote,
        SITE_SETTINGS.cvPlaceholderNote
      ),
      skillGroups: mapSkillGroups(raw.skillGroups) ?? SKILL_GROUPS,
    };
  } catch (error) {
    console.warn(
      "[content] Falling back to local SITE_SETTINGS:",
      error instanceof Error ? error.message : String(error)
    );
    return SITE_SETTINGS;
  }
}

export async function getSkillGroups(): Promise<readonly SkillGroup[]> {
  const settings = await getSiteSettings();
  return settings.skillGroups && settings.skillGroups.length > 0
    ? settings.skillGroups
    : SKILL_GROUPS;
}

export async function getProjects(): Promise<readonly ProjectCaseStudy[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");

  if (!sanityClient) {
    return PROJECTS;
  }

  try {
    const rawList = await sanityClient.fetch<RawProject[]>(PROJECTS_QUERY);
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return PROJECTS;
    }

    const mapped = rawList
      .filter((item): item is NonNullable<RawProject> => item !== null)
      .map((item) => mapProject(item))
      .filter((item): item is ProjectCaseStudy => item !== null)
      .sort((a, b) => a.order - b.order);

    return mapped.length > 0 ? mapped : PROJECTS;
  } catch (error) {
    console.warn(
      "[content] Falling back to local PROJECTS:",
      error instanceof Error ? error.message : String(error)
    );
    return PROJECTS;
  }
}

export async function getFeaturedProjects(): Promise<
  readonly ProjectCaseStudy[]
> {
  const allProjects = await getProjects();
  const featured = allProjects
    .filter((project) => project.featured)
    .sort((a, b) => a.order - b.order);

  return featured.length > 0 ? featured : allProjects.slice(0, 2);
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectCaseStudy | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects", `project:${slug}`);

  if (sanityClient) {
    try {
      const raw = await sanityClient.fetch<RawProject>(PROJECT_BY_SLUG_QUERY, {
        slug,
      });
      if (raw) {
        const mapped = mapProject(raw);
        if (mapped) return mapped;
      }
    } catch (error) {
      console.warn(
        `[content] Falling back to local project for slug "${slug}":`,
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  return PROJECTS.find((project) => project.slug === slug) ?? null;
}

export async function getNextProject(
  currentSlug: string
): Promise<ProjectCaseStudy> {
  const allProjects = await getProjects();
  const index = allProjects.findIndex((project) => project.slug === currentSlug);
  const nextIndex = index >= 0 ? (index + 1) % allProjects.length : 0;
  return allProjects[nextIndex] ?? PROJECTS[0];
}

export async function getExperiences(): Promise<readonly ExperienceItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("experiences");

  if (!sanityClient) {
    return EXPERIENCES;
  }

  try {
    const rawList =
      await sanityClient.fetch<RawExperience[]>(EXPERIENCES_QUERY);
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return EXPERIENCES;
    }

    const mapped = rawList
      .map((item, index) => mapExperience(item, index))
      .filter((item): item is ExperienceItem => item !== null)
      .sort((a, b) => a.order - b.order);

    return mapped.length > 0 ? mapped : EXPERIENCES;
  } catch (error) {
    console.warn(
      "[content] Falling back to local EXPERIENCES:",
      error instanceof Error ? error.message : String(error)
    );
    return EXPERIENCES;
  }
}

export async function getCertifications(): Promise<
  readonly CertificationItem[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("certifications");

  if (!sanityClient) {
    return CERTIFICATIONS;
  }

  try {
    const rawList =
      await sanityClient.fetch<RawCertification[]>(CERTIFICATIONS_QUERY);
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return CERTIFICATIONS;
    }

    const mapped = rawList
      .map((item, index) => mapCertification(item, index))
      .filter((item): item is CertificationItem => item !== null)
      .sort((a, b) => a.order - b.order);

    return mapped.length > 0 ? mapped : CERTIFICATIONS;
  } catch (error) {
    console.warn(
      "[content] Falling back to local CERTIFICATIONS:",
      error instanceof Error ? error.message : String(error)
    );
    return CERTIFICATIONS;
  }
}

export async function getFeaturedCertifications(): Promise<
  readonly CertificationItem[]
> {
  const allCertifications = await getCertifications();
  const featured = allCertifications
    .filter((cert) => cert.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);

  return featured.length > 0 ? featured : allCertifications.slice(0, 4);
}

function mapBlogCategory(
  raw: RawBlogCategory | undefined,
  fallback?: BlogCategory
): BlogCategory | null {
  const slug = nonEmptyString(raw?.slug);
  if (!slug) {
    return fallback ?? null;
  }

  const localMatch =
    BLOG_CATEGORIES.find((cat) => cat.slug === slug) ?? fallback;

  const accentRaw = raw?.accentColor ?? localMatch?.accentColor ?? "blue";
  const accentColor: BlogCategoryAccent = VALID_CATEGORY_ACCENTS.has(
    accentRaw as BlogCategoryAccent
  )
    ? (accentRaw as BlogCategoryAccent)
    : "blue";

  return {
    id: nonEmptyString(raw?._id) ?? localMatch?.id ?? `category-${slug}`,
    slug,
    title: resolveLocalized(
      raw?.title,
      localMatch?.title ?? { en: slug, id: slug }
    ),
    description: resolveLocalized(
      raw?.description,
      localMatch?.description ?? { en: "", id: "" }
    ),
    accentColor,
  };
}

function normalizeRichBlocks(
  rawBlocks: RawRichBlockNode[] | null | undefined,
  keyPrefix: string
): BlogPortableTextNode[] {
  if (!Array.isArray(rawBlocks)) return [];

  const normalized: BlogPortableTextNode[] = [];

  for (let index = 0; index < rawBlocks.length; index += 1) {
    const node = rawBlocks[index];
    if (!node || typeof node._type !== "string") continue;

    const key = nonEmptyString(node._key) ?? `${keyPrefix}-${index + 1}`;

    if (node._type === "block") {
      const styleRaw = node.style ?? "normal";
      const style: PortableTextTextBlock["style"] = VALID_TEXT_STYLES.has(
        styleRaw as NonNullable<PortableTextTextBlock["style"]>
      )
        ? (styleRaw as NonNullable<PortableTextTextBlock["style"]>)
        : "normal";

      const listItem =
        node.listItem === "bullet" || node.listItem === "number"
          ? node.listItem
          : undefined;

      const children: PortableTextSpan[] = Array.isArray(node.children)
        ? node.children.map((span, spanIdx) => ({
            _type: "span",
            _key: nonEmptyString(span?._key) ?? `${key}-s${spanIdx + 1}`,
            text: typeof span?.text === "string" ? span.text : "",
            marks: Array.isArray(span?.marks)
              ? span.marks.filter((m): m is string => typeof m === "string")
              : [],
          }))
        : [];

      const markDefs: PortableTextMarkDef[] = Array.isArray(node.markDefs)
        ? node.markDefs
            .filter(
              (def): def is RawRichMarkDef & { _key: string; href: string } =>
                def?._type === "link" &&
                Boolean(nonEmptyString(def?._key)) &&
                Boolean(nonEmptyString(def?.href))
            )
            .map((def) => ({
              _key: def._key.trim(),
              _type: "link",
              href: def.href.trim(),
              openInNewTab:
                typeof def.openInNewTab === "boolean"
                  ? def.openInNewTab
                  : undefined,
            }))
        : [];

      normalized.push({
        _type: "block",
        _key: key,
        style,
        ...(listItem ? { listItem, level: node.level ?? 1 } : {}),
        markDefs,
        children,
      });
      continue;
    }

    if (node._type === "codeBlock") {
      const code = typeof node.code === "string" ? node.code : "";
      if (!code.trim()) continue;
      normalized.push({
        _type: "codeBlock",
        _key: key,
        language: nonEmptyString(node.language) ?? "text",
        filename: nonEmptyString(node.filename),
        code,
      });
      continue;
    }

    if (node._type === "image") {
      const resolvedUrl = node.asset
        ? urlForImage(node as SanityImageSource, {
            width: 1400,
            quality: 85,
          })
        : nonEmptyString(node.imageUrl) ?? null;

      if (!resolvedUrl) continue;

      normalized.push({
        _type: "image",
        _key: key,
        url: resolvedUrl,
        alt: nonEmptyString(node.alt),
        caption: nonEmptyString(node.caption),
        width:
          typeof node.imageDimensions?.width === "number"
            ? node.imageDimensions.width
            : undefined,
        height:
          typeof node.imageDimensions?.height === "number"
            ? node.imageDimensions.height
            : undefined,
      });
    }
  }

  return normalized;
}

function estimateReadingTimeMinutes(
  blocks: readonly BlogPortableTextNode[]
): number {
  let wordCount = 0;

  for (const node of blocks) {
    if (node._type === "block") {
      const text = node.children.map((span) => span.text).join(" ").trim();
      if (text) {
        wordCount += text.split(/\s+/).length;
      }
    } else if (node._type === "codeBlock") {
      const lineCount = node.code.split(/\r?\n/).length;
      // Count code lines conservatively as ~3 reading words equivalent per line
      wordCount += Math.ceil(lineCount * 3);
    }
  }

  return Math.max(1, Math.ceil(wordCount / 200));
}

function mapBlogPost(raw: NonNullable<RawBlogPost>): BlogPost | null {
  const slug = nonEmptyString(raw.slug);
  if (!slug) return null;

  const localFallback = BLOG_POSTS.find((item) => item.slug === slug);

  const fallbackCategory = localFallback?.category ?? BLOG_CATEGORIES[1];
  const category =
    mapBlogCategory(raw.category, fallbackCategory) ?? fallbackCategory;

  const enBodyRaw = normalizeRichBlocks(raw.body?.en, `${slug}-en`);
  const idBodyRaw = normalizeRichBlocks(raw.body?.id, `${slug}-id`);

  const enBody =
    enBodyRaw.length > 0
      ? enBodyRaw
      : idBodyRaw.length > 0
        ? idBodyRaw
        : (localFallback?.body.en ?? []);
  const idBody =
    idBodyRaw.length > 0
      ? idBodyRaw
      : enBodyRaw.length > 0
        ? enBodyRaw
        : (localFallback?.body.id ?? []);

  const coverImage = raw.coverImage?.asset
    ? urlForImage(raw.coverImage as SanityImageSource, {
        width: 1600,
        quality: 85,
      })
    : null;

  const tags = Array.isArray(raw.tags)
    ? raw.tags
        .map((tag) => nonEmptyString(tag))
        .filter((tag): tag is string => Boolean(tag))
    : [];

  const status: BlogPostStatus =
    raw.status === "draft" ? "draft" : "published";

  const publishedAt =
    nonEmptyString(raw.publishedAt) ??
    localFallback?.publishedAt ??
    "2026-12-01T00:00:00.000Z";

  return {
    id: nonEmptyString(raw._id) ?? localFallback?.id ?? `post-${slug}`,
    slug,
    title: resolveLocalized(
      raw.title,
      localFallback?.title ?? { en: slug, id: slug }
    ),
    status,
    featured:
      typeof raw.featured === "boolean"
        ? raw.featured
        : (localFallback?.featured ?? false),
    publishedAt,
    category,
    tags: tags.length > 0 ? tags : (localFallback?.tags ?? []),
    coverImage,
    coverImageAlt: resolveOptionalLocalized(raw.coverImage?.alt),
    excerpt: resolveLocalized(
      raw.excerpt,
      localFallback?.excerpt ?? { en: "", id: "" }
    ),
    body: {
      en: enBody,
      id: idBody,
    },
    readingTimeMinutes: {
      en:
        enBody.length > 0
          ? estimateReadingTimeMinutes(enBody)
          : (localFallback?.readingTimeMinutes.en ?? 1),
      id:
        idBody.length > 0
          ? estimateReadingTimeMinutes(idBody)
          : (localFallback?.readingTimeMinutes.id ?? 1),
    },
  };
}

export async function getBlogCategories(): Promise<readonly BlogCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  if (!sanityClient) {
    return BLOG_CATEGORIES;
  }

  try {
    const rawList = await sanityClient.fetch<RawBlogCategory[]>(
      BLOG_CATEGORIES_QUERY
    );
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return BLOG_CATEGORIES;
    }

    const mapped = rawList
      .map((item) => mapBlogCategory(item))
      .filter((item): item is BlogCategory => item !== null);

    return mapped.length > 0 ? mapped : BLOG_CATEGORIES;
  } catch (error) {
    console.warn(
      "[content] Falling back to local BLOG_CATEGORIES:",
      error instanceof Error ? error.message : String(error)
    );
    return BLOG_CATEGORIES;
  }
}

export async function getBlogPosts(): Promise<readonly BlogPost[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  if (!sanityClient) {
    return BLOG_POSTS;
  }

  try {
    const rawList = await sanityClient.fetch<RawBlogPost[]>(POSTS_QUERY);
    if (!Array.isArray(rawList) || rawList.length === 0) {
      return BLOG_POSTS;
    }

    const mapped = rawList
      .filter((item): item is NonNullable<RawBlogPost> => item !== null)
      .map((item) => mapBlogPost(item))
      .filter((item): item is BlogPost => item !== null);

    return mapped.length > 0 ? mapped : BLOG_POSTS;
  } catch (error) {
    console.warn(
      "[content] Falling back to local BLOG_POSTS:",
      error instanceof Error ? error.message : String(error)
    );
    return BLOG_POSTS;
  }
}

export async function getBlogPostBySlug(
  slug: string
): Promise<BlogPost | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", `post:${slug}`);

  if (sanityClient) {
    try {
      const raw = await sanityClient.fetch<RawBlogPost>(POST_BY_SLUG_QUERY, {
        slug,
      });
      if (raw) {
        const mapped = mapBlogPost(raw);
        if (mapped) return mapped;
      }
    } catch (error) {
      console.warn(
        `[content] Falling back to local post for slug "${slug}":`,
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}

export async function getRelatedBlogPosts(
  currentSlug: string
): Promise<readonly BlogPost[]> {
  const allPosts = await getBlogPosts();
  return allPosts.filter((post) => post.slug !== currentSlug).slice(0, 2);
}
