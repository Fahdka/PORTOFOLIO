import type { ProjectCaseStudy } from "@/types/portfolio";

export const PROJECTS: readonly ProjectCaseStudy[] = [
  {
    id: "yng-apparel-studio-os",
    indexNumber: "01",
    slug: "yng-apparel-studio-os",
    title: {
      en: "YNG Apparel — Custom Streetwear & DTF Studio OS",
      id: "YNG Apparel — Custom Streetwear & DTF Studio OS",
    },
    shortTitle: {
      en: "YNG APPAREL STUDIO OS",
      id: "YNG APPAREL STUDIO OS",
    },
    tagline: {
      en: "End-to-end custom streetwear storefront, exact pricing matrix engine, and 5-stage production OS.",
      id: "Platform storefront streetwear kustom, mesin kalkulasi matriks harga presisi, dan Studio OS produksi 5 tahap.",
    },
    featured: true,
    order: 1,
    year: "2026",
    role: {
      en: "Project Manager, Lead Full-Stack Engineer & DevOps",
      id: "Project Manager, Lead Full-Stack Engineer & DevOps",
    },
    teamContext: {
      en: "Team of 5",
      id: "Tim 5 Orang",
    },
    deploymentStatus: "maintenance",
    deploymentNote: {
      en: "Live deployment at yngapparel.web.id is temporarily awaiting VPS provider network recovery. A guided walkthrough and private repository access are available on request.",
      id: "Deployment produksi di yngapparel.web.id sementara menunggu pemulihan jaringan penyedia VPS. Demo terpandu dan akses repositori privat tersedia atas permintaan.",
    },
    liveUrl: "https://yngapparel.web.id",
    repoUrl: "https://github.com/Nimbluue/YNGApparel",
    isPrivateRepo: true,
    techStack: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "GSAP",
      "PWA",
      "Web Push (VAPID)",
      "Node.js",
      "Express.js",
      "Apollo Server v5",
      "GraphQL",
      "Zod",
      "PDFKit",
      "PostgreSQL (Supabase)",
      "JWT",
      "bcrypt",
      "Google OAuth 2.0",
      "Cloudflare Turnstile",
      "Ubuntu VPS",
      "NGINX",
      "SSL/TLS",
      "PM2",
    ],
    metrics: [
      {
        value: "v1.8.1",
        label: {
          en: "Production Release",
          id: "Rilis Produksi",
        },
        detail: {
          en: "41/41 sub-issues · 10/10 live UAT",
          id: "41/41 sub-issue · 10/10 live UAT",
        },
      },
      {
        value: "225 / 225",
        label: {
          en: "Automated Tests Passed",
          id: "Tes Otomatis Lulus",
        },
        detail: {
          en: "34 test files · 0 lint/TS errors",
          id: "34 file tes · 0 error lint/TS",
        },
      },
      {
        value: "47–178 ms",
        label: {
          en: "/graphql API Latency",
          id: "Latensi API /graphql",
        },
        detail: {
          en: "Production response range",
          id: "Rentang respons produksi",
        },
      },
      {
        value: "38 Tables",
        label: {
          en: "PostgreSQL Schema",
          id: "Skema PostgreSQL",
        },
        detail: {
          en: "17 SQL migrations · 1,078 pricing cells",
          id: "17 migrasi SQL · 1.078 sel harga",
        },
      },
    ],
    problem: {
      en: [
        "A local DTF printing and custom streetwear studio in Batam relied on manual quoting from complex PDF price tables spanning 17 fabrics × 23 sizes × 8 DTF print areas.",
        "Customer design files, bank transfer proofs, and workshop status updates were scattered across WhatsApp threads and spreadsheets with zero centralized audit trail or tamper-proof price verification.",
      ],
      id: [
        "UMKM studio sablon DTF & custom streetwear di Batam sebelumnya menghitung penawaran secara manual dari tabel PDF pricelist kompleks (17 jenis bahan × 23 ukuran × 8 area sablon DTF).",
        "File desain pelanggan, bukti transfer, dan pembaruan progres workshop tersebar di WhatsApp serta spreadsheet tanpa audit trail terpusat maupun verifikasi harga anti-manipulasi.",
      ],
    },
    solutionIntro: {
      en: "We architected a two-sided production platform unifying customer self-service quoting with an internal 5-stage workshop operating system.",
      id: "Kami merancang platform produksi dua sisi yang menyatukan kalkulator penawaran mandiri pelanggan dengan sistem operasi workshop internal 5 tahap.",
    },
    solutionSurfaces: [
      {
        id: "customer-storefront",
        badge: {
          en: "SIDE 01 // CUSTOMER",
          id: "SISI 01 // PELANGGAN",
        },
        title: {
          en: "Customer Storefront & Custom Lab",
          id: "Storefront Pelanggan & Custom Lab",
        },
        summary: {
          en: "Guided ordering experience built on exact studio pricing rules and live order visibility.",
          id: "Pengalaman pemesanan terpandu berbasis aturan harga presisi studio dan visibilitas status pesanan.",
        },
        highlights: {
          en: [
            "79-model catalog paired with an interactive Size Guide",
            "Exact Pricelist Matrix calculator (auto wholesale ≥12 pcs, 70% DP lock, 7 add-ons)",
            "Automatic zone shipping calculation & Web Push notifications",
            "Real-time 5-stage customer order tracking",
          ],
          id: [
            "Katalog 79 model dilengkapi Size Guide interaktif",
            "Kalkulator Exact Pricelist Matrix (grosir otomatis ≥12 pcs, kunci DP 70%, 7 item add-on)",
            "Kalkulasi ongkir zona otomatis & notifikasi Web Push",
            "Pelacakan status pesanan 5 tahap untuk pelanggan",
          ],
        },
      },
      {
        id: "internal-studio-os",
        badge: {
          en: "SIDE 02 // OPERATIONS",
          id: "SISI 02 // OPERASIONAL",
        },
        title: {
          en: "Internal Studio OS (Admin)",
          id: "Studio OS Internal (Admin)",
        },
        summary: {
          en: "Production control center for workshop teams, pricing governance, and financial auditing.",
          id: "Pusat kendali produksi bagi tim workshop, tata kelola harga, dan audit keuangan.",
        },
        highlights: {
          en: [
            "5-stage production Kanban board with QC photo uploads",
            "Price-free A4 PDF SPK work orders generated for the workshop floor",
            "Pricing matrix editor & Live Preview homepage management",
            "Net revenue reports with CSV export, Multi-Superadmin, & Audit Logs",
          ],
          id: [
            "Kanban produksi 5 tahap dengan unggah foto QC",
            "Cetak SPK PDF A4 tanpa harga khusus untuk tim workshop",
            "Editor matriks harga & Live Preview beranda",
            "Laporan omzet bersih + ekspor CSV, Multi-Superadmin, & Audit Log",
          ],
        },
      },
    ],
    architectureDecisions: [
      {
        title: {
          en: "100% GraphQL Core + Isolated Binary Endpoints",
          id: "Inti 100% GraphQL + Endpoint Biner Terisolasi",
        },
        description: {
          en: "16 frontend service modules communicate over /graphql (Apollo Server v5), while 7 /api routes are strictly isolated for multipart uploads (designs, transfer proofs, QC photos) and binary streams (PDF SPK, CSV) to keep JSON payloads lean.",
          id: "16 modul layanan frontend berjalan di /graphql (Apollo Server v5), sedangkan 7 endpoint /api diisolasi khusus untuk multipart upload (desain, bukti transfer, foto QC) dan binary stream (PDF SPK, CSV) agar payload JSON tetap ringan.",
        },
      },
      {
        title: {
          en: "Shared Pricing Engine (@yng/shared) & Anti-Tampering",
          id: "Shared Pricing Engine (@yng/shared) & Anti-Manipulasi",
        },
        description: {
          en: "Converted 1,078 active pricing cells (from 1,233 total cells) into a shared monorepo package. Totals, ≥12 pcs wholesale discounts, and Extra minimum rules are always recomputed and verified server-side.",
          id: "Mengonversi 1.078 sel harga aktif (dari 1.233 total sel) ke paket monorepo bersama. Seluruh total, diskon grosir ≥12 pcs, dan syarat minimal Extra selalu dihitung ulang serta diverifikasi di server-side.",
        },
      },
      {
        title: {
          en: "Instant JWT Revocation (token_version) & Audit Logs",
          id: "Revokasi JWT Instan (token_version) & Audit Log",
        },
        description: {
          en: "Solved stateless JWT revocation by incrementing token_version in PostgreSQL whenever staff roles change or accounts are disabled. Protected the last active Superadmin from deactivation and recorded actions in audit_logs (WIB timestamp & IP).",
          id: "Mengatasi sifat stateless JWT dengan menaikkan token_version di PostgreSQL saat peran staf berubah atau dinonaktifkan. Dilengkapi proteksi anti-penonaktifan Superadmin aktif terakhir dan pencatatan otomatis ke audit_logs (waktu WIB & IP).",
        },
      },
      {
        title: {
          en: "Decoupled Cloud DB + Self-Hosted VPS",
          id: "Cloud DB Terpisah + Self-Hosted VPS",
        },
        description: {
          en: "Separated PostgreSQL and file storage (Supabase) from the Ubuntu VPS runtime (NGINX + PM2) so business data stays durable, backed up, and easy to migrate during VPS node network incidents.",
          id: "Memisahkan PostgreSQL dan Storage (Supabase) dari VPS Ubuntu (NGINX + PM2) agar data bisnis tetap aman, terlindungi, dan mudah dimigrasi maupun dipulihkan saat terjadi gangguan jaringan pada node VPS.",
        },
      },
    ],
    outcomes: {
      en: [
        "Shipped production release v1.8.1 with 41/41 sub-issues completed and 10/10 live UAT scenarios passed.",
        "Achieved 225/225 automated tests passing across 34 test files with zero lint or TypeScript errors.",
        "Measured 47–178 ms production /graphql API latency backed by 38 PostgreSQL tables and 17 SQL migrations.",
      ],
      id: [
        "Merilis versi produksi v1.8.1 dengan 41/41 sub-issue tuntas dan 10/10 skenario live UAT lulus.",
        "Mencapai 225/225 automated tests lulus pada 34 file tes dengan 0 error lint maupun TypeScript.",
        "Tercatat latensi API /graphql produksi 47–178 ms di atas 38 tabel PostgreSQL dan 17 migrasi SQL.",
      ],
    },
    previewDiagram: {
      eyebrow: {
        en: "SYSTEM BLUEPRINT // V1.8.1",
        id: "CETAK BIRU SISTEM // V1.8.1",
      },
      title: {
        en: "Two-Sided GraphQL + Binary Pipeline",
        id: "Arsitektur Dua Sisi GraphQL + Endpoint Biner",
      },
      layers: [
        {
          id: "client",
          label: "CLIENT · REACT + VITE PWA",
          detail: {
            en: "Customer Storefront (79 models) & 5-Stage Admin Kanban",
            id: "Storefront Pelanggan (79 model) & Kanban Admin 5 Tahap",
          },
        },
        {
          id: "api",
          label: "API · APOLLO V5 + 7 /API ROUTES",
          detail: {
            en: "16 GraphQL modules (47–178 ms) · Isolated uploads, PDF SPK & CSV",
            id: "16 modul GraphQL (47–178 ms) · Upload, PDF SPK & CSV terisolasi",
          },
        },
        {
          id: "domain",
          label: "CORE · @YNG/SHARED + AUTH",
          detail: {
            en: "1,078 pricing cells · token_version JWT · audit_logs (WIB + IP)",
            id: "1.078 sel harga · token_version JWT · audit_logs (WIB + IP)",
          },
        },
        {
          id: "infra",
          label: "DATA & INFRA · DECOUPLED",
          detail: {
            en: "Supabase PostgreSQL (38 tables) + Ubuntu VPS (NGINX · PM2 · SSL)",
            id: "Supabase PostgreSQL (38 tabel) + Ubuntu VPS (NGINX · PM2 · SSL)",
          },
        },
      ],
      footerMeta: {
        en: "225/225 tests passed · 17 SQL migrations",
        id: "225/225 tes lulus · 17 migrasi SQL",
      },
    },
  },
  {
    id: "fahdka-personal-studio",
    indexNumber: "02",
    slug: "fahdka-personal-studio",
    title: {
      en: "fahdka.my.id — Personal Studio & Architecture",
      id: "fahdka.my.id — Personal Studio & Arsitektur",
    },
    shortTitle: {
      en: "FAHDKA PERSONAL STUDIO",
      id: "FAHDKA PERSONAL STUDIO",
    },
    tagline: {
      en: "Bilingual dual-theme personal studio engineered with 60fps spring interactions and owner-only headless CMS architecture.",
      id: "Personal studio dwibahasa dual-theme dengan interaksi spring 60fps dan arsitektur headless CMS khusus pemilik.",
    },
    featured: true,
    order: 2,
    year: "2026",
    role: {
      en: "Solo Full-Stack Product Engineer & Design Systems Architect",
      id: "Solo Full-Stack Product Engineer & Arsitek Design System",
    },
    teamContext: {
      en: "Solo Project",
      id: "Proyek Mandiri",
    },
    deploymentStatus: "live",
    liveUrl: "https://fahdka.my.id",
    repoUrl: "https://github.com/Fahdka",
    isPrivateRepo: false,
    techStack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind CSS v4",
      "next-intl",
      "@wrksz/themes",
      "Motion",
      "Lenis",
      "Zod",
      "Resend",
      "Cloudflare Turnstile",
      "Sanity CMS (Phase 2)",
    ],
    metrics: [
      {
        value: "ID / EN",
        label: {
          en: "Bilingual Static Routes",
          id: "Rute Statis Dwibahasa",
        },
        detail: {
          en: "next-intl + Next.js 16 proxy",
          id: "next-intl + proxy Next.js 16",
        },
      },
      {
        value: "60–30–10",
        label: {
          en: "Dual-Theme Tokens",
          id: "Token Dual-Theme",
        },
        detail: {
          en: "Obsidian Dark & Porcelain Light",
          id: "Obsidian Dark & Porcelain Light",
        },
      },
      {
        value: "60 fps",
        label: {
          en: "Spring Motion Craft",
          id: "Animasi Spring",
        },
        detail: {
          en: "GPU-composited · reduced-motion safe",
          id: "GPU-composited · patuh reduced-motion",
        },
      },
      {
        value: "Zero-Leak",
        label: {
          en: "Security Architecture",
          id: "Arsitektur Keamanan",
        },
        detail: {
          en: "Route isolation & server-only env",
          id: "Isolasi route & env server-only",
        },
      },
    ],
    problem: {
      en: [
        "Most developer portfolios are either static brochures that fail to prove engineering depth or visually heavy sites that sacrifice accessibility, mobile performance, and bilingual clarity.",
        "The goal was to craft a personal studio that lets recruiters scan verified engineering decisions in under 60 seconds while demonstrating real architecture, security, and motion restraint.",
      ],
      id: [
        "Kebanyakan portofolio developer hanya menjadi brosur statis yang kurang membuktikan kedalaman rekayasa, atau terlalu berat animasinya hingga mengorbankan aksesibilitas dan performa mobile.",
        "Tujuannya adalah membangun personal studio yang memudahkan rekruter memindai keputusan rekayasa dalam <60 detik sekaligus membuktikan arsitektur nyata, keamanan, dan kontrol animasi.",
      ],
    },
    solutionIntro: {
      en: "Designed around a clean App Router foundation combining token-driven dual theming, strict locale isolation, and progressive CMS readiness.",
      id: "Dirancang di atas fondasi App Router yang bersih dengan dual-theme berbasis token, isolasi route locale yang ketat, dan kesiapan CMS progresif.",
    },
    solutionSurfaces: [
      {
        id: "design-motion-layer",
        badge: {
          en: "LAYER 01 // CRAFT & UX",
          id: "LAPISAN 01 // CRAFT & UX",
        },
        title: {
          en: "Dual-Theme Design System & Tactile Motion",
          id: "Sistem Desain Dual-Theme & Animasi Taktil",
        },
        summary: {
          en: "Hybrid dark/light color architecture paired with restrained, GPU-composited spring physics.",
          id: "Arsitektur warna hybrid gelap/terang dipadukan dengan fisika spring terkomposit GPU yang terkendali.",
        },
        highlights: {
          en: [
            "Obsidian Dark default + Porcelain Light mode via @wrksz/themes without React 19 script errors",
            "Inline SVG 48×48 architectural crosshair grid + Gemini Blue aurora layers",
            "Custom magnetic pointer using useMotionValue/useSpring, unmounted on touch & reduced-motion",
          ],
          id: [
            "Default Obsidian Dark + mode Porcelain Light via @wrksz/themes bebas error script React 19",
            "Grid arsitektural crosshair SVG inline 48×48 + lapisan aurora Biru Gemini",
            "Kursor magnetik kustom berbasis useMotionValue/useSpring, nonaktif di layar sentuh & reduced-motion",
          ],
        },
      },
      {
        id: "architecture-security-layer",
        badge: {
          en: "LAYER 02 // INFRA & SECURITY",
          id: "LAPISAN 02 // INFRA & KEAMANAN",
        },
        title: {
          en: "Route Isolation & Phase 2 CMS Blueprint",
          id: "Isolasi Route & Cetak Biru CMS Fase 2",
        },
        summary: {
          en: "Production-first routing and security boundaries engineered before integrating Sanity Studio.",
          id: "Batasan routing dan keamanan produksi yang disiapkan sejak awal sebelum integrasi Sanity Studio.",
        },
        highlights: {
          en: [
            "src/proxy.ts isolates /studio, /api, and static assets from next-intl locale redirects",
            "Typed Localized<T> seed data mirrors Sanity GROQ schema for zero-rewrite migration",
            "Planned server-only contact pipeline (Zod + Resend + Turnstile) & WhatsApp redirect handler",
          ],
          id: [
            "src/proxy.ts mengisolasi /studio, /api, dan aset statis dari redirect locale next-intl",
            "Data seed bertipe Localized<T> selaras skema GROQ Sanity agar migrasi tanpa bongkar UI",
            "Arsitektur kontak server-only (Zod + Resend + Turnstile) & redirect WhatsApp anti-scraping",
          ],
        },
      },
    ],
    architectureDecisions: [
      {
        title: {
          en: "Next.js 16 proxy.ts + Static Bilingual Prerendering",
          id: "Next.js 16 proxy.ts + Prerender Statis Dwibahasa",
        },
        description: {
          en: "Uses the Next.js 16 proxy convention to negotiate /en and /id routes while explicitly excluding /studio and /api so embedded tools never collide with localization middleware.",
          id: "Menggunakan konvensi proxy Next.js 16 untuk mengelola rute /en dan /id sambil mengecualikan /studio dan /api secara eksplisit agar tool internal tidak bertabrakan dengan middleware lokalisasi.",
        },
      },
      {
        title: {
          en: "Migrated Theme Engine to @wrksz/themes for React 19",
          id: "Migrasi Theme Engine ke @wrksz/themes untuk React 19",
        },
        description: {
          en: "Replaced next-themes with @wrksz/themes/next and @wrksz/themes/client to eliminate React 19 inline script rendering errors under Next.js 16 Cache Components while keeping zero flash on load.",
          id: "Mengganti next-themes dengan @wrksz/themes/next dan @wrksz/themes/client untuk menghilangkan error rendering script inline React 19 pada Cache Components Next.js 16 tanpa flash tema.",
        },
      },
      {
        title: {
          en: "Sanity-Mirrored TypeScript Data Layer",
          id: "Layer Data TypeScript Selaras Skema Sanity",
        },
        description: {
          en: "Authored domain types with Localized<T> objects ({ en, id }) and structured arrays matching the Sanity schema specification so Phase 2 swaps data sources cleanly behind a single interface.",
          id: "Menyusun tipe domain dengan objek Localized<T> ({ en, id }) dan struktur array yang identik dengan spesifikasi skema Sanity agar Fase 2 cukup menukar sumber data.",
        },
      },
    ],
    outcomes: {
      en: [
        "All localized pages and case study slugs statically prerender under Next.js 16 Turbopack with strict TypeScript and ESLint zero-error gates.",
        "Dual-theme tokens pass WCAG AA contrast guidelines across Obsidian Dark and Porcelain Light modes.",
        "Actual Lighthouse production scores will be recorded here following Phase 1 deployment.",
      ],
      id: [
        "Seluruh halaman dwibahasa dan slug studi kasus ter-prerender statis di Next.js 16 Turbopack dengan quality gate TypeScript strict & ESLint 0 error.",
        "Token warna dual-theme dirancang memenuhi standar kontras WCAG AA pada mode Obsidian Dark dan Porcelain Light.",
        "Skor Lighthouse produksi aktual akan dicatat di sini setelah deployment Fase 1 selesai.",
      ],
    },
    previewDiagram: {
      eyebrow: {
        en: "STUDIO ARCHITECTURE // PHASE 1 MVP",
        id: "ARSITEKTUR STUDIO // FASE 1 MVP",
      },
      title: {
        en: "Bilingual App Router & Security Boundary",
        id: "App Router Dwibahasa & Batas Keamanan",
      },
      layers: [
        {
          id: "routing",
          label: "EDGE · SRC/PROXY.TS",
          detail: {
            en: "next-intl (/en, /id) · excludes /studio, /api & static assets",
            id: "next-intl (/en, /id) · kecualikan /studio, /api & aset statis",
          },
        },
        {
          id: "ui",
          label: "UI · TAILWIND V4 + @WRKSZ/THEMES",
          detail: {
            en: "60–30–10 tokens · Plus Jakarta Sans · Inter · JetBrains Mono",
            id: "Token 60–30–10 · Plus Jakarta Sans · Inter · JetBrains Mono",
          },
        },
        {
          id: "motion",
          label: "MOTION · MOTION/REACT + LENIS",
          detail: {
            en: "GPU-composited springs · pointer:fine cursor · reduced-motion",
            id: "Spring GPU · kursor pointer:fine · patuh reduced-motion",
          },
        },
        {
          id: "data",
          label: "DATA · TYPED SEED -> SANITY GROQ",
          detail: {
            en: "Localized<T> contract ready for HMAC-verified revalidation",
            id: "Kontrak Localized<T> siap untuk revalidasi HMAC Sanity",
          },
        },
      ],
      footerMeta: {
        en: "Next.js 16.5.3 · React 19.3.1 · strict TS",
        id: "Next.js 16.5.3 · React 19.3.1 · TS strict",
      },
    },
  },
];

export function getFeaturedProjects(): readonly ProjectCaseStudy[] {
  return PROJECTS.filter((project) => project.featured).sort(
    (a, b) => a.order - b.order
  );
}

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getNextProject(currentSlug: string): ProjectCaseStudy {
  const index = PROJECTS.findIndex((project) => project.slug === currentSlug);
  const nextIndex = index >= 0 ? (index + 1) % PROJECTS.length : 0;
  return PROJECTS[nextIndex];
}
