import type { AppLocale } from "@/i18n/routing";

export type Localized<T> = {
  en: T;
  id: T;
};

export type DeploymentStatus =
  | "live"
  | "maintenance"
  | "demo_on_request"
  | "internal";

export interface ProjectMetric {
  value: string;
  label: Localized<string>;
  detail?: Localized<string>;
}

export interface ArchitectureDecision {
  title: Localized<string>;
  description: Localized<string>;
}

export interface SolutionSurface {
  id: string;
  badge: Localized<string>;
  title: Localized<string>;
  summary: Localized<string>;
  highlights: Localized<string[]>;
}

export interface ProjectArchitectureLayer {
  id: string;
  label: string;
  detail: Localized<string>;
}

export interface ProjectArchitecturePreview {
  eyebrow: Localized<string>;
  title: Localized<string>;
  layers: ProjectArchitectureLayer[];
  footerMeta: Localized<string>;
}

export interface ProjectGalleryImage {
  url: string;
  alt?: Localized<string>;
  caption?: Localized<string>;
}

export type ProjectDownloadKind =
  | "apk"
  | "desktop"
  | "web"
  | "archive"
  | "document";

export interface ProjectDownloadItem {
  id: string;
  label: Localized<string>;
  kind: ProjectDownloadKind;
  platform?: string;
  version?: string;
  fileSize?: string;
  url: string;
  sha256?: string;
}

export interface ProjectShowcaseGalleryImage {
  id: string;
  type: "galleryImage";
  url: string;
  alt?: Localized<string>;
  caption?: Localized<string>;
}

export interface ProjectShowcaseVideo {
  id: string;
  type: "videoShowcase";
  title: Localized<string>;
  caption?: Localized<string>;
  videoUrl: string;
  posterUrl?: string | null;
}

export interface ProjectShowcaseAudio {
  id: string;
  type: "audioShowcase";
  title: Localized<string>;
  caption?: Localized<string>;
  audioUrl: string;
}

export interface ProjectShowcaseFigma {
  id: string;
  type: "figmaEmbed";
  title: Localized<string>;
  caption?: Localized<string>;
  shareUrl: string;
  embedUrl: string;
}

export type ProjectShowcaseItem =
  | ProjectShowcaseGalleryImage
  | ProjectShowcaseVideo
  | ProjectShowcaseAudio
  | ProjectShowcaseFigma;

export interface ProjectCaseStudy {
  id: string;
  indexNumber: string;
  slug: string;
  title: Localized<string>;
  shortTitle: Localized<string>;
  tagline: Localized<string>;
  featured: boolean;
  order: number;
  year: string;
  role: Localized<string>;
  teamContext: Localized<string>;
  deploymentStatus: DeploymentStatus;
  deploymentNote?: Localized<string>;
  liveUrl?: string;
  repoUrl?: string;
  isPrivateRepo: boolean;
  coverImage?: string | null;
  coverImageAlt?: Localized<string>;
  gallery?: ProjectGalleryImage[];
  downloads?: ProjectDownloadItem[];
  showcaseItems?: ProjectShowcaseItem[];
  techStack: string[];
  metrics: ProjectMetric[];
  problem: Localized<string[]>;
  solutionIntro: Localized<string>;
  solutionSurfaces: SolutionSurface[];
  architectureDecisions: ArchitectureDecision[];
  outcomes: Localized<string[]>;
  previewDiagram: ProjectArchitecturePreview;
}

export function localize<T>(value: Localized<T>, locale: AppLocale): T {
  return value[locale];
}

export type ExperienceCategory = "education" | "organization" | "work";

export interface ExperienceItem {
  id: string;
  category: ExperienceCategory;
  title: Localized<string>;
  organization: string;
  location: string;
  period: Localized<string>;
  isCurrent: boolean;
  highlights: Localized<string[]>;
  order: number;
}

export type CertificationCategory =
  | "web_engineering"
  | "ai_ml"
  | "cloud_devops"
  | "language_general";

export interface CertificationItem {
  id: string;
  title: Localized<string>;
  issuer: string;
  category: CertificationCategory;
  issueDate: Localized<string>;
  expiryDate?: Localized<string>;
  certificateImage: string | null;
  credentialUrl?: string;
  credentialId?: string;
  summary: Localized<string>;
  featured: boolean;
  order: number;
}

export type SkillTier = "core" | "exploring";

export type SkillDomain =
  | "frontend"
  | "backend"
  | "database"
  | "infra"
  | "modern_web"
  | "ai_cloud";

export interface SkillGroup {
  id: string;
  tier: SkillTier;
  domain: SkillDomain;
  label: Localized<string>;
  items: string[];
}

export interface SocialLink {
  platform: "github" | "linkedin" | "instagram" | "x" | "other";
  label: string;
  handle: string;
  url: string;
  priority: "primary" | "secondary";
}

export interface SiteSettingsData {
  ownerName: string;
  monogram: string;
  location: Localized<string>;
  availabilityStatus: Localized<string>;
  isAvailable: boolean;
  heroHeadline: string;
  heroBadge: Localized<string>;
  heroSubheadline: Localized<string>;
  aboutBio: Localized<string[]>;
  statusHighlights: Localized<string[]>;
  profileImage: string | null;
  publicEmail?: string;
  showPublicEmail: boolean;
  showWhatsappButton: boolean;
  whatsappDefaultMessage: Localized<string>;
  socialLinks: SocialLink[];
  cvFileIdUrl: string | null;
  cvFileEnUrl: string | null;
  showCvButton: boolean;
  cvPlaceholderNote: Localized<string>;
  skillGroups?: readonly SkillGroup[];
}

export type BlogCategoryAccent = "blue" | "gold" | "neutral";

export interface BlogCategory {
  id: string;
  slug: string;
  title: Localized<string>;
  description: Localized<string>;
  accentColor: BlogCategoryAccent;
}

export interface PortableTextMarkDef {
  _key: string;
  _type: "link";
  href: string;
  openInNewTab?: boolean;
}

export interface PortableTextSpan {
  _type: "span";
  _key: string;
  text: string;
  marks?: string[];
}

export interface PortableTextTextBlock {
  _type: "block";
  _key: string;
  style?: "normal" | "h2" | "h3" | "h4" | "blockquote";
  listItem?: "bullet" | "number";
  level?: number;
  markDefs?: PortableTextMarkDef[];
  children: PortableTextSpan[];
}

export interface PortableTextCodeBlock {
  _type: "codeBlock";
  _key: string;
  language: string;
  filename?: string;
  code: string;
}

export interface PortableTextImageBlock {
  _type: "image";
  _key: string;
  url: string;
  alt?: string;
  caption?: string;
  width?: number;
  height?: number;
}

export type BlogPortableTextNode =
  | PortableTextTextBlock
  | PortableTextCodeBlock
  | PortableTextImageBlock;

export type BlogPostStatus = "draft" | "published";

export interface BlogPost {
  id: string;
  slug: string;
  title: Localized<string>;
  status: BlogPostStatus;
  featured: boolean;
  publishedAt: string;
  category: BlogCategory;
  tags: string[];
  coverImage: string | null;
  coverImageAlt?: Localized<string>;
  excerpt: Localized<string>;
  body: Localized<BlogPortableTextNode[]>;
  readingTimeMinutes: Localized<number>;
}

export interface BlogHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface CommandProjectItem {
  slug: string;
  indexNumber: string;
  title: string;
  tagline: string;
}

export interface CommandPostItem {
  slug: string;
  title: string;
  categoryTitle: string;
  readingTime: number;
}
