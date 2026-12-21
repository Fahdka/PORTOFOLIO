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
