import type { Localized } from "@/types/portfolio";

export type ServiceId =
  | "brand-websites"
  | "web-app"
  | "ecommerce-engine"
  | "perf-devops-ai";

export type ProjectStageId = "new-mvp" | "rebuild" | "optimization";

export type ProjectTimelineId = "sprint" | "standard" | "flexible";

export type ServiceIconKey = "globe" | "layers" | "shopping-bag" | "cpu";

export interface ServicePillar {
  id: ServiceId;
  icon: ServiceIconKey;
  title: Localized<string>;
  description: Localized<string>;
  deliverables: Localized<string[]>;
  proofNote: Localized<string>;
}

export interface ProjectStageOption {
  id: ProjectStageId;
  label: Localized<string>;
}

export interface ProjectTimelineOption {
  id: ProjectTimelineId;
  label: Localized<string>;
}

export const SERVICES: readonly ServicePillar[] = [
  {
    id: "brand-websites",
    icon: "globe",
    title: {
      en: "Brand & Studio Websites",
      id: "Website Brand & Studio",
    },
    description: {
      en: "Bilingual websites engineered with Next.js App Router, Sanity CMS, crisp 60fps interactions, and clean SEO.",
      id: "Website dwibahasa berbasis Next.js App Router, Sanity CMS, interaksi 60fps presisi, dan arsitektur SEO bersih.",
    },
    deliverables: {
      en: ["Next.js App Router", "Sanity CMS", "60fps Motion", "Bilingual SEO"],
      id: ["Next.js App Router", "Sanity CMS", "Motion 60fps", "SEO Dwibahasa"],
    },
    proofNote: {
      en: "Proof: fahdka.my.id Studio Architecture",
      id: "Bukti: Arsitektur Studio fahdka.my.id",
    },
  },
  {
    id: "web-app",
    icon: "layers",
    title: {
      en: "Custom Web Apps & Internal OS",
      id: "Aplikasi Web Kustom & Internal OS",
    },
    description: {
      en: "Typed full-stack systems with React/TypeScript, Node.js APIs, PostgreSQL modeling, auth, and RBAC.",
      id: "Sistem full-stack dengan React/TypeScript, API Node.js, pemodelan PostgreSQL, autentikasi, dan RBAC.",
    },
    deliverables: {
      en: ["React / TypeScript", "GraphQL & REST API", "PostgreSQL / Supabase", "Auth & RBAC"],
      id: ["React / TypeScript", "API GraphQL & REST", "PostgreSQL / Supabase", "Auth & RBAC"],
    },
    proofNote: {
      en: "Proof: YNG Apparel Studio OS · 38 tables, 225/225 tests",
      id: "Bukti: YNG Apparel Studio OS · 38 tabel, 225/225 tes",
    },
  },
  {
    id: "ecommerce-engine",
    icon: "shopping-bag",
    title: {
      en: "E-Commerce & Custom Order Engines",
      id: "E-Commerce & Mesin Pemesanan Kustom",
    },
    description: {
      en: "Custom storefronts with server-verified pricing matrices, multi-stage order pipelines, and webhook integrations.",
      id: "Storefront kustom dengan matriks harga terverifikasi server, pipeline pesanan bertahap, dan integrasi webhook.",
    },
    deliverables: {
      en: ["Custom Storefront", "Pricing Matrix Engine", "Order Pipeline", "Webhooks & PDF SPK"],
      id: ["Storefront Kustom", "Pricing Matrix Engine", "Pipeline Produksi", "Webhook & SPK PDF"],
    },
    proofNote: {
      en: "Proof: YNG Apparel · 1,078 active pricing cells & 5-stage Kanban",
      id: "Bukti: YNG Apparel · 1.078 sel harga aktif & Kanban 5 tahap",
    },
  },
  {
    id: "perf-devops-ai",
    icon: "cpu",
    title: {
      en: "Performance, DevOps & AI Workflows",
      id: "Performa, DevOps & Workflow AI",
    },
    description: {
      en: "Core Web Vitals audits, Ubuntu VPS/NGINX/SSL deployment, hardened serverless routes, and AI workflow hooks.",
      id: "Audit Core Web Vitals, deployment VPS Ubuntu/NGINX/SSL, pipeline serverless aman, dan integrasi workflow AI.",
    },
    deliverables: {
      en: ["Core Web Vitals", "Linux VPS & NGINX", "SSL & Hardened API", "AI Workflows"],
      id: ["Core Web Vitals", "VPS Linux & NGINX", "SSL & API Aman", "Workflow AI"],
    },
    proofNote: {
      en: "Proof: Self-hosted Ubuntu/NGINX & Next.js 16 Edge setup",
      id: "Bukti: Infrastruktur Ubuntu/NGINX & Next.js 16 mandiri",
    },
  },
] as const;

export const PROJECT_STAGES: readonly ProjectStageOption[] = [
  {
    id: "new-mvp",
    label: {
      en: "New Product / MVP",
      id: "Produk Baru / MVP",
    },
  },
  {
    id: "rebuild",
    label: {
      en: "Production Rebuild",
      id: "Rebuild Sistem Produksi",
    },
  },
  {
    id: "optimization",
    label: {
      en: "Feature & Optimization",
      id: "Fitur Baru & Optimasi",
    },
  },
] as const;

export const PROJECT_TIMELINES: readonly ProjectTimelineOption[] = [
  {
    id: "sprint",
    label: {
      en: "2–4 Weeks (Sprint)",
      id: "2–4 Minggu (Sprint)",
    },
  },
  {
    id: "standard",
    label: {
      en: "1–2 Months",
      id: "1–2 Bulan",
    },
  },
  {
    id: "flexible",
    label: {
      en: "Flexible / Ongoing",
      id: "Fleksibel / Berkelanjutan",
    },
  },
] as const;

const SERVICE_MAP = new Map<string, ServicePillar>(
  SERVICES.map((service) => [service.id, service])
);

const STAGE_MAP = new Map<string, ProjectStageOption>(
  PROJECT_STAGES.map((stage) => [stage.id, stage])
);

const TIMELINE_MAP = new Map<string, ProjectTimelineOption>(
  PROJECT_TIMELINES.map((timeline) => [timeline.id, timeline])
);

export function findServiceById(id: string): ServicePillar | undefined {
  return SERVICE_MAP.get(id);
}

export function findStageById(id: string): ProjectStageOption | undefined {
  return STAGE_MAP.get(id);
}

export function findTimelineById(id: string): ProjectTimelineOption | undefined {
  return TIMELINE_MAP.get(id);
}
