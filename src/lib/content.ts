import { cacheLife, cacheTag } from "next/cache";
import type { SanityImageSource } from "@sanity/image-url";
import { CERTIFICATIONS } from "@/data/certifications";
import { EXPERIENCES } from "@/data/experiences";
import { SITE_SETTINGS, SKILL_GROUPS } from "@/data/profile";
import { PROJECTS } from "@/data/projects";
import { sanityClient } from "@/sanity/lib/client";
import { urlForImage } from "@/sanity/lib/image";
import {
  CERTIFICATIONS_QUERY,
  EXPERIENCES_QUERY,
  PROJECT_BY_SLUG_QUERY,
  PROJECTS_QUERY,
  SITE_SETTINGS_QUERY,
} from "@/sanity/lib/queries";
import type {
  ArchitectureDecision,
  CertificationCategory,
  CertificationItem,
  DeploymentStatus,
  ExperienceCategory,
  ExperienceItem,
  Localized,
  ProjectArchitectureLayer,
  ProjectArchitecturePreview,
  ProjectCaseStudy,
  ProjectGalleryImage,
  ProjectMetric,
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

const VALID_DEPLOYMENT_STATUSES = new Set<DeploymentStatus>([
  "live",
  "maintenance",
  "demo_on_request",
  "internal",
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
    const url = nonEmptyString(raw?.url);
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
    liveUrl: nonEmptyString(raw.liveUrl) ?? localFallback?.liveUrl,
    repoUrl: nonEmptyString(raw.repoUrl) ?? localFallback?.repoUrl,
    isPrivateRepo:
      typeof raw.isPrivateRepo === "boolean"
        ? raw.isPrivateRepo
        : (localFallback?.isPrivateRepo ?? false),
    coverImage,
    coverImageAlt: resolveOptionalLocalized(raw.coverImage?.alt),
    gallery: gallery.length > 0 ? gallery : undefined,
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
    credentialUrl: nonEmptyString(raw.credentialUrl),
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
      monogram: nonEmptyString(raw.monogram) ?? SITE_SETTINGS.monogram,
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
