/**
 * Idempotent seed script for Sanity CMS (createIfNotExists).
 *
 * Usage (local terminal only):
 *   1. Set NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET,
 *      and SANITY_API_WRITE_TOKEN in .env.local (or export in shell).
 *   2. Run: npm run seed:sanity
 *
 * SAFETY: SANITY_API_WRITE_TOKEN is ONLY used in this local CLI script.
 * Never expose it in NEXT_PUBLIC_* or Next.js runtime code.
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "next-sanity";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

function toPortableText(paragraphs, keyPrefix) {
  return paragraphs.map((text, index) => ({
    _type: "block",
    _key: `${keyPrefix}-p${index + 1}`,
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: `${keyPrefix}-s${index + 1}`,
        text,
        marks: [],
      },
    ],
  }));
}

loadEnvLocal();

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET?.trim() || "production";
const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION?.trim() || "2025-05-01";
const token = process.env.SANITY_API_WRITE_TOKEN?.trim();

if (!projectId || !token) {
  console.error(
    "Missing required env vars for seeding Sanity.\n" +
      "Please set NEXT_PUBLIC_SANITY_PROJECT_ID and SANITY_API_WRITE_TOKEN in .env.local or your shell.\n" +
      "Dataset defaults to 'production'."
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

const DOCUMENTS = [
  // Singleton siteSettings
  {
    _id: "siteSettings",
    _type: "siteSettings",
    ownerName: "Fahd Khalaf Raissa",
    monogram: "FK",
    location: {
      en: "Batam, Indonesia · UTC+7",
      id: "Batam, Indonesia · UTC+7",
    },
    availabilityStatus: {
      en: "Available for Projects & Internships",
      id: "Tersedia untuk Proyek & Magang",
    },
    isAvailable: true,
    heroHeadline: "FAHD KHALAF RAISSA",
    heroBadge: {
      en: "FULL-STACK PRODUCT ENGINEER",
      id: "FULL-STACK PRODUCT ENGINEER",
    },
    heroSubheadline: {
      en: "Building end-to-end web products—from resilient backend architecture and database design to tactile, high-performance interfaces.",
      id: "Merancang dan membangun produk web end-to-end—dari arsitektur backend dan pemodelan database yang tangguh hingga antarmuka interaktif berperforma tinggi.",
    },
    aboutBio: {
      en: toPortableText(
        [
          "I am Fahd Khalaf Raissa, an Information Technology undergraduate at Universitas Internasional Batam (2025–present) and a Software Engineering graduate from SMK Negeri 7 Batam (89.15 average).",
          "I focus on Full-Stack Product Engineering—spanning GraphQL/REST APIs, PostgreSQL modeling, stateless authentication, interactive UI craft, and self-hosted Linux VPS deployment. Balancing full-time operational work alongside evening university studies has trained me to ship with strict attention to detail, clear documentation, and production accountability.",
        ],
        "bio-en"
      ),
      id: toPortableText(
        [
          "Saya Fahd Khalaf Raissa, mahasiswa S1 Teknologi Informasi di Universitas Internasional Batam (2025–sekarang) dan lulusan Rekayasa Perangkat Lunak (RPL) SMK Negeri 7 Batam (rata-rata 89,15).",
          "Fokus utama saya adalah Full-Stack Product Engineering—mencakup perancangan API GraphQL/REST, pemodelan database PostgreSQL, keamanan autentikasi, antarmuka interaktif, hingga deployment VPS Linux mandiri. Menjalani kerja penuh waktu sambil kuliah malam membentuk kebiasaan kerja saya agar selalu rapi, teliti terhadap data, patuh SOP, dan tuntas sampai tahap produksi.",
        ],
        "bio-id"
      ),
    },
    statusHighlights: [
      {
        _type: "localizedString",
        _key: "hl-1",
        en: "B.Sc. Information Technology · UIB (Evening Class)",
        id: "S1 Teknologi Informasi · UIB (Kelas Malam)",
      },
      {
        _type: "localizedString",
        _key: "hl-2",
        en: "Full-Time Admin Warehouse · PT Kiens Kapupon Internasional",
        id: "Admin Warehouse Full-Time · PT Kiens Kapupon Internasional",
      },
      {
        _type: "localizedString",
        _key: "hl-3",
        en: "SMKN 7 Batam Software Engineering · 89.15 Avg",
        id: "RPL SMKN 7 Batam · Rata-Rata 89,15",
      },
    ],
    showPublicEmail: true,
    whatsappDefaultMessage: {
      en: "Hi Fahd, I saw your portfolio at fahdka.my.id and would like to discuss...",
      id: "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id dan ingin berdiskusi...",
    },
    showWhatsappButton: true,
    socialLinks: [
      {
        _type: "socialLink",
        _key: "soc-github",
        platform: "github",
        label: "GitHub",
        handle: "@Fahdka",
        url: "https://github.com/Fahdka",
        priority: "primary",
      },
      {
        _type: "socialLink",
        _key: "soc-linkedin",
        platform: "linkedin",
        label: "LinkedIn",
        handle: "Fahd Khalaf Raissa",
        url: "https://www.linkedin.com/in/fahd-khalaf-raissa-850674387",
        priority: "primary",
      },
      {
        _type: "socialLink",
        _key: "soc-instagram",
        platform: "instagram",
        label: "Instagram",
        handle: "@fhd.moonc",
        url: "https://www.instagram.com/fhd.moonc",
        priority: "secondary",
      },
    ],
    showCvButton: true,
    cvPlaceholderNote: {
      en: "CV Product Engineer is currently being updated. PDF download will be enabled directly from Sanity Studio.",
      id: "CV Product Engineer segera diperbarui. Unduhan PDF akan aktif langsung melalui Sanity Studio.",
    },
    skillGroups: [
      {
        _type: "skillGroup",
        _key: "core-frontend",
        tier: "core",
        domain: "frontend",
        label: { en: "Frontend", id: "Frontend" },
        items: [
          "React",
          "TypeScript",
          "JavaScript",
          "HTML/CSS",
          "Tailwind CSS",
          "Vite",
        ],
      },
      {
        _type: "skillGroup",
        _key: "core-backend",
        tier: "core",
        domain: "backend",
        label: { en: "Backend & API", id: "Backend & API" },
        items: ["Node.js", "Express.js", "GraphQL (Apollo Server v5)", "Zod"],
      },
      {
        _type: "skillGroup",
        _key: "core-database",
        tier: "core",
        domain: "database",
        label: { en: "Database & Tools", id: "Database & Tools" },
        items: ["PostgreSQL (Supabase)", "SQL", "Git/GitHub", "Beekeeper Studio"],
      },
      {
        _type: "skillGroup",
        _key: "core-infra",
        tier: "core",
        domain: "infra",
        label: { en: "Infra & Auth", id: "Infra & Auth" },
        items: [
          "Linux VPS (Ubuntu)",
          "NGINX Reverse Proxy",
          "SSL/TLS (Let's Encrypt)",
          "PM2",
          "JWT",
          "bcrypt",
          "Cloudflare Turnstile",
        ],
      },
      {
        _type: "skillGroup",
        _key: "exploring-modern-web",
        tier: "exploring",
        domain: "modern_web",
        label: { en: "Modern Web & Motion", id: "Modern Web & Motion" },
        items: [
          "Next.js (App Router)",
          "Motion (Framer Motion)",
          "GSAP",
          "Lenis",
          "Sanity CMS",
        ],
      },
      {
        _type: "skillGroup",
        _key: "exploring-ai-cloud",
        tier: "exploring",
        domain: "ai_cloud",
        label: { en: "AI, Cloud & Others", id: "AI, Cloud & Lainnya" },
        items: [
          "Python",
          "AI & Machine Learning Fundamentals (Dicoding/IDCamp)",
          "Cloud Computing Fundamentals (AWS Academy)",
          "PHP",
          "Cisco Networking Basics",
          "IoT",
          "Automated Testing",
        ],
      },
    ],
  },

  // Projects (Case Studies)
  {
    _id: "project-yng-apparel-studio-os",
    _type: "project",
    indexNumber: "01",
    slug: { _type: "slug", current: "yng-apparel-studio-os" },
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
        _type: "projectMetric",
        _key: "m1",
        value: "v1.8.1",
        label: { en: "Production Release", id: "Rilis Produksi" },
        detail: {
          en: "41/41 sub-issues · 10/10 live UAT",
          id: "41/41 sub-issue · 10/10 live UAT",
        },
      },
      {
        _type: "projectMetric",
        _key: "m2",
        value: "225 / 225",
        label: { en: "Automated Tests Passed", id: "Tes Otomatis Lulus" },
        detail: {
          en: "34 test files · 0 lint/TS errors",
          id: "34 file tes · 0 error lint/TS",
        },
      },
      {
        _type: "projectMetric",
        _key: "m3",
        value: "47–178 ms",
        label: { en: "/graphql API Latency", id: "Latensi API /graphql" },
        detail: {
          en: "Production response range",
          id: "Rentang respons produksi",
        },
      },
      {
        _type: "projectMetric",
        _key: "m4",
        value: "38 Tables",
        label: { en: "PostgreSQL Schema", id: "Skema PostgreSQL" },
        detail: {
          en: "17 SQL migrations · 1,078 pricing cells",
          id: "17 migrasi SQL · 1.078 sel harga",
        },
      },
    ],
    problem: {
      en: toPortableText(
        [
          "A local DTF printing and custom streetwear studio in Batam relied on manual quoting from complex PDF price tables spanning 17 fabrics × 23 sizes × 8 DTF print areas.",
          "Customer design files, bank transfer proofs, and workshop status updates were scattered across WhatsApp threads and spreadsheets with zero centralized audit trail or tamper-proof price verification.",
        ],
        "yng-prob-en"
      ),
      id: toPortableText(
        [
          "UMKM studio sablon DTF & custom streetwear di Batam sebelumnya menghitung penawaran secara manual dari tabel PDF pricelist kompleks (17 jenis bahan × 23 ukuran × 8 area sablon DTF).",
          "File desain pelanggan, bukti transfer, dan pembaruan progres workshop tersebar di WhatsApp serta spreadsheet tanpa audit trail terpusat maupun verifikasi harga anti-manipulasi.",
        ],
        "yng-prob-id"
      ),
    },
    solution: {
      en: toPortableText(
        [
          "We architected a two-sided production platform unifying customer self-service quoting with an internal 5-stage workshop operating system.",
        ],
        "yng-sol-en"
      ),
      id: toPortableText(
        [
          "Kami merancang platform produksi dua sisi yang menyatukan kalkulator penawaran mandiri pelanggan dengan sistem operasi workshop internal 5 tahap.",
        ],
        "yng-sol-id"
      ),
    },
    solutionSurfaces: [
      {
        _type: "solutionSurface",
        _key: "customer-storefront",
        badge: { en: "SIDE 01 // CUSTOMER", id: "SISI 01 // PELANGGAN" },
        title: {
          en: "Customer Storefront & Custom Lab",
          id: "Storefront Pelanggan & Custom Lab",
        },
        summary: {
          en: "Guided ordering experience built on exact studio pricing rules and live order visibility.",
          id: "Pengalaman pemesanan terpandu berbasis aturan harga presisi studio dan visibilitas status pesanan.",
        },
        highlights: [
          {
            _type: "localizedString",
            _key: "cs1",
            en: "79-model catalog paired with an interactive Size Guide",
            id: "Katalog 79 model dilengkapi Size Guide interaktif",
          },
          {
            _type: "localizedString",
            _key: "cs2",
            en: "Exact Pricelist Matrix calculator (auto wholesale ≥12 pcs, 70% DP lock, 7 add-ons)",
            id: "Kalkulator Exact Pricelist Matrix (grosir otomatis ≥12 pcs, kunci DP 70%, 7 item add-on)",
          },
          {
            _type: "localizedString",
            _key: "cs3",
            en: "Automatic zone shipping calculation & Web Push notifications",
            id: "Kalkulasi ongkir zona otomatis & notifikasi Web Push",
          },
          {
            _type: "localizedString",
            _key: "cs4",
            en: "Real-time 5-stage customer order tracking",
            id: "Pelacakan status pesanan 5 tahap untuk pelanggan",
          },
        ],
      },
      {
        _type: "solutionSurface",
        _key: "internal-studio-os",
        badge: { en: "SIDE 02 // OPERATIONS", id: "SISI 02 // OPERASIONAL" },
        title: {
          en: "Internal Studio OS (Admin)",
          id: "Studio OS Internal (Admin)",
        },
        summary: {
          en: "Production control center for workshop teams, pricing governance, and financial auditing.",
          id: "Pusat kendali produksi bagi tim workshop, tata kelola harga, dan audit keuangan.",
        },
        highlights: [
          {
            _type: "localizedString",
            _key: "is1",
            en: "5-stage production Kanban board with QC photo uploads",
            id: "Kanban produksi 5 tahap dengan unggah foto QC",
          },
          {
            _type: "localizedString",
            _key: "is2",
            en: "Price-free A4 PDF SPK work orders generated for the workshop floor",
            id: "Cetak SPK PDF A4 tanpa harga khusus untuk tim workshop",
          },
          {
            _type: "localizedString",
            _key: "is3",
            en: "Pricing matrix editor & Live Preview homepage management",
            id: "Editor matriks harga & Live Preview beranda",
          },
          {
            _type: "localizedString",
            _key: "is4",
            en: "Net revenue reports with CSV export, Multi-Superadmin, & Audit Logs",
            id: "Laporan omzet bersih + ekspor CSV, Multi-Superadmin, & Audit Log",
          },
        ],
      },
    ],
    architectureDecisions: [
      {
        _type: "architectureDecision",
        _key: "d1",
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
        _type: "architectureDecision",
        _key: "d2",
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
        _type: "architectureDecision",
        _key: "d3",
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
        _type: "architectureDecision",
        _key: "d4",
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
      en: toPortableText(
        [
          "Shipped production release v1.8.1 with 41/41 sub-issues completed and 10/10 live UAT scenarios passed.",
          "Achieved 225/225 automated tests passing across 34 test files with zero lint or TypeScript errors.",
          "Measured 47–178 ms production /graphql API latency backed by 38 PostgreSQL tables and 17 SQL migrations.",
        ],
        "yng-out-en"
      ),
      id: toPortableText(
        [
          "Merilis versi produksi v1.8.1 dengan 41/41 sub-issue tuntas dan 10/10 skenario live UAT lulus.",
          "Mencapai 225/225 automated tests lulus pada 34 file tes dengan 0 error lint maupun TypeScript.",
          "Tercatat latensi API /graphql produksi 47–178 ms di atas 38 tabel PostgreSQL dan 17 migrasi SQL.",
        ],
        "yng-out-id"
      ),
    },
  },
  {
    _id: "project-fahdka-personal-studio",
    _type: "project",
    indexNumber: "02",
    slug: { _type: "slug", current: "fahdka-personal-studio" },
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
      "Sanity CMS",
    ],
    metrics: [
      {
        _type: "projectMetric",
        _key: "f1",
        value: "ID / EN",
        label: { en: "Bilingual Static Routes", id: "Rute Statis Dwibahasa" },
        detail: {
          en: "next-intl + Next.js 16 proxy",
          id: "next-intl + proxy Next.js 16",
        },
      },
      {
        _type: "projectMetric",
        _key: "f2",
        value: "60–30–10",
        label: { en: "Dual-Theme Tokens", id: "Token Dual-Theme" },
        detail: {
          en: "Obsidian Dark & Porcelain Light",
          id: "Obsidian Dark & Porcelain Light",
        },
      },
      {
        _type: "projectMetric",
        _key: "f3",
        value: "60 fps",
        label: { en: "Spring Motion Craft", id: "Animasi Spring" },
        detail: {
          en: "GPU-composited · reduced-motion safe",
          id: "GPU-composited · patuh reduced-motion",
        },
      },
      {
        _type: "projectMetric",
        _key: "f4",
        value: "Zero-Leak",
        label: { en: "Security Architecture", id: "Arsitektur Keamanan" },
        detail: {
          en: "Route isolation & server-only env",
          id: "Isolasi route & env server-only",
        },
      },
    ],
    problem: {
      en: toPortableText(
        [
          "Most developer portfolios are either static brochures that fail to prove engineering depth or visually heavy sites that sacrifice accessibility, mobile performance, and bilingual clarity.",
          "The goal was to craft a personal studio that lets recruiters scan verified engineering decisions in under 60 seconds while demonstrating real architecture, security, and motion restraint.",
        ],
        "fk-prob-en"
      ),
      id: toPortableText(
        [
          "Kebanyakan portofolio developer hanya menjadi brosur statis yang kurang membuktikan kedalaman rekayasa, atau terlalu berat animasinya hingga mengorbankan aksesibilitas dan performa mobile.",
          "Tujuannya adalah membangun personal studio yang memudahkan rekruter memindai keputusan rekayasa dalam <60 detik sekaligus membuktikan arsitektur nyata, keamanan, dan kontrol animasi.",
        ],
        "fk-prob-id"
      ),
    },
    solution: {
      en: toPortableText(
        [
          "Designed around a clean App Router foundation combining token-driven dual theming, strict locale isolation, and progressive CMS readiness.",
        ],
        "fk-sol-en"
      ),
      id: toPortableText(
        [
          "Dirancang di atas fondasi App Router yang bersih dengan dual-theme berbasis token, isolasi route locale yang ketat, dan kesiapan CMS progresif.",
        ],
        "fk-sol-id"
      ),
    },
    architectureDecisions: [
      {
        _type: "architectureDecision",
        _key: "fd1",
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
        _type: "architectureDecision",
        _key: "fd2",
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
        _type: "architectureDecision",
        _key: "fd3",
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
      en: toPortableText(
        [
          "All localized pages and case study slugs statically prerender under Next.js 16 Turbopack with strict TypeScript and ESLint zero-error gates.",
          "Dual-theme tokens pass WCAG AA contrast guidelines across Obsidian Dark and Porcelain Light modes.",
          "Actual Lighthouse production scores will be recorded here following Phase 1 deployment.",
        ],
        "fk-out-en"
      ),
      id: toPortableText(
        [
          "Seluruh halaman dwibahasa dan slug studi kasus ter-prerender statis di Next.js 16 Turbopack dengan quality gate TypeScript strict & ESLint 0 error.",
          "Token warna dual-theme dirancang memenuhi standar kontras WCAG AA pada mode Obsidian Dark dan Porcelain Light.",
          "Skor Lighthouse produksi aktual akan dicatat di sini setelah deployment Fase 1 selesai.",
        ],
        "fk-out-id"
      ),
    },
  },

  // Experiences
  {
    _id: "experience-work-kiens-warehouse",
    _type: "experience",
    category: "work",
    title: {
      en: "Admin Warehouse (Full-Time)",
      id: "Admin Warehouse (Full-Time)",
    },
    organization: "PT Kiens Kapupon Internasional",
    location: "Batam, Indonesia",
    startDate: "2026-05",
    isCurrent: true,
    highlights: [
      {
        _type: "localizedString",
        _key: "e1h1",
        en: "Manage daily inventory tracking via internal systems and Microsoft Excel with strict data accuracy.",
        id: "Mengelola pencatatan stok harian via sistem internal dan Microsoft Excel dengan ketelitian data tinggi.",
      },
      {
        _type: "localizedString",
        _key: "e1h2",
        en: "Execute routine stock opname cycles, Delivery Order (Surat Jalan) issuance, and invoice verification.",
        id: "Menjalankan stock opname rutin, penerbitan Surat Jalan (Delivery Order), dan verifikasi faktur.",
      },
      {
        _type: "localizedString",
        _key: "e1h3",
        en: "Maintain SOP compliance and structured documentation while balancing full-time work with evening IT university classes.",
        id: "Menjaga kepatuhan SOP serta kerapian dokumentasi sambil menjalankan kuliah malam S1 Teknologi Informasi.",
      },
    ],
    order: 1,
  },
  {
    _id: "experience-org-hmps-secretary-2",
    _type: "experience",
    category: "organization",
    title: { en: "Secretary 2", id: "Sekretaris 2" },
    organization: "HMPS TI Universitas Internasional Batam",
    location: "Batam, Indonesia",
    startDate: "2026",
    periodLabel: { en: "2026", id: "2026" },
    isCurrent: true,
    highlights: [
      {
        _type: "localizedString",
        _key: "e2h1",
        en: "Coordinate association administration, meeting minutes, and structured official documentation.",
        id: "Mengelola administrasi himpunan, notulensi rapat, dan dokumentasi resmi organisasi.",
      },
      {
        _type: "localizedString",
        _key: "e2h2",
        en: "Prepared the accountability report (LPJ) for Funday Program Studi Teknologi Informasi 2026 (Pantai Melayu, Batam, Nov 2026).",
        id: "Menyusun LPJ Funday Program Studi Teknologi Informasi 2026 (Pantai Melayu, Batam, Nov 2026).",
      },
    ],
    order: 2,
  },
  {
    _id: "experience-org-hmps-research-training",
    _type: "experience",
    category: "organization",
    title: {
      en: "Member — Research & Training Division",
      id: "Anggota Divisi Research & Training",
    },
    organization: "HMPS TI Universitas Internasional Batam",
    location: "Batam, Indonesia",
    periodLabel: { en: "Active Member", id: "Anggota Aktif" },
    isCurrent: true,
    highlights: [
      {
        _type: "localizedString",
        _key: "e3h1",
        en: "Contribute to technical skill development and collaborative IT projects focused on Web and IoT tracks.",
        id: "Berperan dalam pengembangan keterampilan teknis dan proyek kolaboratif IT pada bidang Web dan IoT.",
      },
    ],
    order: 3,
  },
  {
    _id: "experience-edu-uib-it",
    _type: "experience",
    category: "education",
    title: {
      en: "B.Sc. in Information Technology",
      id: "S1 Teknologi Informasi",
    },
    organization: "Universitas Internasional Batam (UIB)",
    location: "Batam, Indonesia",
    startDate: "2025",
    isCurrent: true,
    highlights: [
      {
        _type: "localizedString",
        _key: "e4h1",
        en: "Pursuing evening undergraduate studies in Information Technology alongside full-time operational work.",
        id: "Menempuh pendidikan S1 Teknologi Informasi kelas malam paralel dengan pekerjaan penuh waktu.",
      },
    ],
    order: 4,
  },
  {
    _id: "experience-work-imk-pkl",
    _type: "experience",
    category: "work",
    title: {
      en: "Content Creator (PKL / Internship)",
      id: "Content Creator (PKL / Magang)",
    },
    organization: "PT Inovasi Muda Kreatif",
    location: "PT Kiens Kapupon Internasional Placement · Batam",
    startDate: "2024-10",
    endDate: "2025-04",
    isCurrent: false,
    highlights: [
      {
        _type: "localizedString",
        _key: "e5h1",
        en: "Produced digital promotional content aligned with company brand guidelines and production schedules.",
        id: "Memproduksi konten promosi digital sesuai pedoman brand dan jadwal produksi perusahaan.",
      },
    ],
    order: 5,
  },
  {
    _id: "experience-org-laskobar-pid",
    _type: "experience",
    category: "organization",
    title: {
      en: "Public Information & Documentation Officer",
      id: "Public Information & Documentation Officer",
    },
    organization: "Paskibra (LASKOBAR) SMK Negeri 7 Batam",
    location: "Batam, Indonesia",
    startDate: "2023-09",
    endDate: "2024-10",
    isCurrent: false,
    highlights: [
      {
        _type: "localizedString",
        _key: "e6h1",
        en: "Managed event documentation, administrative data archiving, and cross-division communication coordination.",
        id: "Mengelola dokumentasi kegiatan, pengarsipan data administratif, dan koordinasi komunikasi lintas divisi.",
      },
    ],
    order: 6,
  },
  {
    _id: "experience-edu-smkn7-rpl",
    _type: "experience",
    category: "education",
    title: {
      en: "Software Engineering (RPL)",
      id: "Rekayasa Perangkat Lunak (RPL)",
    },
    organization: "SMK Negeri 7 Batam",
    location: "Batam, Indonesia",
    startDate: "2022",
    endDate: "2025",
    isCurrent: false,
    highlights: [
      {
        _type: "localizedString",
        _key: "e7h1",
        en: "Graduated with an 89.15 average grade and earned Highly Competent status in the Software Engineering Competency Exam (UKK).",
        id: "Lulus dengan nilai rata-rata 89,15 dan meraih predikat Sangat Kompeten pada Uji Kompetensi Keahlian (UKK) RPL.",
      },
    ],
    order: 7,
  },

  // Certifications
  {
    _id: "certification-toeic-695",
    _type: "certification",
    title: { en: "TOEIC — Score 695", id: "TOEIC — Skor 695" },
    issuer: "English Learning Centre, Universitas Internasional Batam (UIB)",
    category: "language_general",
    issueDate: "Apr 2026",
    summary: {
      en: "Verified institutional TOEIC English proficiency score (695) supporting bilingual technical documentation and collaboration.",
      id: "Skor kemahiran bahasa Inggris TOEIC institusional terverifikasi (695) yang mendukung dokumentasi teknis dan kolaborasi dwibahasa.",
    },
    featured: true,
    order: 1,
  },
  {
    _id: "certification-ukk-rpl",
    _type: "certification",
    title: {
      en: "Skill Competency Examination (UKK) — Software Engineering",
      id: "Uji Kompetensi Keahlian (UKK) — Rekayasa Perangkat Lunak",
    },
    issuer: "SMK Negeri 7 Batam",
    category: "web_engineering",
    issueDate: "Oct 2024",
    summary: {
      en: "Completed practical software engineering competency assessment with a Highly Competent predicate.",
      id: "Menyelesaikan asesmen kompetensi praktik Rekayasa Perangkat Lunak dengan predikat Sangat Kompeten (Highly Competent).",
    },
    featured: true,
    order: 2,
  },
  {
    _id: "certification-cisco-networking",
    _type: "certification",
    title: {
      en: "IT & Networking Certifications",
      id: "Sertifikasi IT & Networking",
    },
    issuer: "Cisco Networking Academy",
    category: "cloud_devops",
    issueDate: "Digital Certificate",
    summary: {
      en: "Foundational IT essentials and computer networking credentials issued through Cisco Networking Academy.",
      id: "Sertifikasi dasar teknologi informasi dan jaringan komputer dari Cisco Networking Academy.",
    },
    featured: true,
    order: 3,
  },
  {
    _id: "certification-pkl-imk",
    _type: "certification",
    title: {
      en: "Practical Work / Internship Certificate (PKL)",
      id: "Sertifikat Praktik Kerja Lapangan (PKL)",
    },
    issuer: "PT Inovasi Muda Kreatif",
    category: "language_general",
    issueDate: "Apr 2025",
    summary: {
      en: "Completed vocational industry internship placement producing digital promotional content from October 2024 to April 2025.",
      id: "Menyelesaikan program magang industri (PKL) produksi konten promosi digital pada periode Oktober 2024 hingga April 2025.",
    },
    featured: true,
    order: 4,
  },

  // Blog Categories (ready for Milestone 7)
  {
    _id: "category-frontend-craft-motion",
    _type: "category",
    title: { en: "Frontend Craft & Motion", id: "Frontend Craft & Motion" },
    slug: { _type: "slug", current: "frontend-craft-motion" },
    description: {
      en: "UI craft, dual-theme design systems, accessibility, and 60fps interaction notes.",
      id: "Catatan seputar craft UI, design system dual-theme, aksesibilitas, dan interaksi 60fps.",
    },
    accentColor: "gold",
  },
  {
    _id: "category-backend-system-architecture",
    _type: "category",
    title: {
      en: "Backend & System Architecture",
      id: "Backend & System Architecture",
    },
    slug: { _type: "slug", current: "backend-system-architecture" },
    description: {
      en: "API modeling, GraphQL/REST trade-offs, PostgreSQL schemas, and auth security.",
      id: "Pemodelan API, trade-off GraphQL/REST, skema PostgreSQL, dan keamanan autentikasi.",
    },
    accentColor: "blue",
  },
  {
    _id: "category-devops-production-ops",
    _type: "category",
    title: { en: "DevOps & Production Ops", id: "DevOps & Production Ops" },
    slug: { _type: "slug", current: "devops-production-ops" },
    description: {
      en: "Self-hosted Linux VPS, NGINX, SSL/TLS, PM2, CI/CD, and incident recovery.",
      id: "VPS Linux mandiri, NGINX, SSL/TLS, PM2, CI/CD, dan pemulihan insiden produksi.",
    },
    accentColor: "neutral",
  },
  {
    _id: "category-ai-cloud-engineering-logs",
    _type: "category",
    title: {
      en: "AI, Cloud & Engineering Logs",
      id: "AI, Cloud & Engineering Logs",
    },
    slug: { _type: "slug", current: "ai-cloud-engineering-logs" },
    description: {
      en: "Learning logs covering AI/ML fundamentals, AWS cloud architecture, and product notes.",
      id: "Catatan belajar seputar dasar AI/ML, arsitektur cloud AWS, dan rekayasa produk.",
    },
    accentColor: "blue",
  },

  // Blog Posts (Milestone 7B fallback-aligned bilingual technical notes)
  {
    _id: "post-nextjs-16-bilingual-sanity-revalidation",
    _type: "post",
    title: {
      en: "Dual-Language Architecture & On-Demand Revalidation in Next.js 16 + Sanity",
      id: "Arsitektur Dual-Language & On-Demand Revalidation di Next.js 16 + Sanity",
    },
    slug: { _type: "slug", current: "nextjs-16-bilingual-sanity-revalidation" },
    status: "published",
    featured: true,
    publishedAt: "2026-12-18T09:00:00.000Z",
    category: {
      _type: "reference",
      _ref: "category-backend-system-architecture",
    },
    tags: ["Next.js 16", "Sanity CMS", "next-intl", "Caching"],
    excerpt: {
      en: "How fahdka.my.id isolates Sanity Embedded Studio from bilingual routing, layers Cache Components with local fallbacks, and purges tags instantly via HMAC webhooks.",
      id: "Bagaimana fahdka.my.id mengisolasi Sanity Embedded Studio dari routing dwibahasa, memadukan Cache Components dengan fallback lokal, dan mem-purge tag via webhook HMAC.",
    },
    body: {
      en: [
        {
          _type: "block",
          _key: "p1e-intro",
          style: "normal",
          markDefs: [],
          children: [
            { _type: "span", _key: "p1e-intro-s1", text: "When building ", marks: [] },
            { _type: "span", _key: "p1e-intro-s2", text: "fahdka.my.id", marks: ["code"] },
            {
              _type: "span",
              _key: "p1e-intro-s3",
              text: ", the hardest constraint was making sure a bilingual Next.js 16 portfolio, an embedded Sanity Studio, and on-demand cache invalidation coexist cleanly without route collisions or stale content.",
              marks: [],
            },
          ],
        },
        ...toPortableText(["Isolating /studio and /api from Localization"], "p1e-h1").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            "In Next.js 16, request interception uses the src/proxy.ts convention. Excluding /studio and /api ensures Studio assets resolve cleanly and HMAC webhook signatures reach their handler intact.",
          ],
          "p1e-b1"
        ),
        {
          _type: "codeBlock",
          _key: "p1e-code-proxy",
          language: "typescript",
          filename: "src/proxy.ts",
          code: `import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|studio|.*\\\\..*).*)"],
};`,
        },
        ...toPortableText(["Bilingual Data Layer with Graceful Fallback"], "p1e-h2").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            'Modeling localized fields as { en, id } objects and reading through src/lib/content.ts with Next.js 16 "use cache", cacheLife("hours"), and explicit cacheTag() lets cold builds and transient CMS hiccups fall back gracefully.',
          ],
          "p1e-b2"
        ),
        {
          _type: "codeBlock",
          _key: "p1e-code-content",
          language: "typescript",
          filename: "src/lib/content.ts",
          code: `import { cacheLife, cacheTag } from "next/cache";

export async function getBlogPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", \`post:\${slug}\`);

  if (sanityClient) {
    const raw = await sanityClient.fetch(POST_BY_SLUG_QUERY, { slug });
    if (raw) {
      const mapped = mapBlogPost(raw);
      if (mapped) return mapped;
    }
  }

  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}`,
        },
        ...toPortableText(["HMAC-Verified On-Demand Revalidation"], "p1e-h3").map((b) => ({
          ...b,
          style: "h2",
        })),
        {
          _type: "codeBlock",
          _key: "p1e-code-revalidate",
          language: "typescript",
          filename: "src/app/api/revalidate/route.ts",
          code: `import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Missing secret" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody(request, secret);
  if (!isValidSignature || !body?._type) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (body._type === "post") {
    revalidateTag("posts", { expire: 0 });
    const slug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    if (slug) revalidateTag(\`post:\${slug}\`, { expire: 0 });
  }

  return NextResponse.json({ revalidated: true, type: body._type });
}`,
        },
      ],
      id: [
        {
          _type: "block",
          _key: "p1i-intro",
          style: "normal",
          markDefs: [],
          children: [
            { _type: "span", _key: "p1i-intro-s1", text: "Saat membangun ", marks: [] },
            { _type: "span", _key: "p1i-intro-s2", text: "fahdka.my.id", marks: ["code"] },
            {
              _type: "span",
              _key: "p1i-intro-s3",
              text: ", tantangan utamanya adalah memastikan portofolio dwibahasa Next.js 16, Sanity Embedded Studio, dan invalidasi cache on-demand bisa berjalan berdampingan tanpa tabrakan route ataupun konten basi.",
              marks: [],
            },
          ],
        },
        ...toPortableText(["Isolasi /studio dan /api dari Lokalisasi"], "p1i-h1").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            "Di Next.js 16, intersepsi request menggunakan konvensi src/proxy.ts. Mengecualikan /studio dan /api memastikan aset Studio dimuat sempurna dan signature webhook HMAC sampai ke handler dengan utuh.",
          ],
          "p1i-b1"
        ),
        {
          _type: "codeBlock",
          _key: "p1i-code-proxy",
          language: "typescript",
          filename: "src/proxy.ts",
          code: `import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  matcher: ["/((?!api|trpc|_next|_vercel|studio|.*\\\\..*).*)"],
};`,
        },
        ...toPortableText(["Layer Data Dwibahasa dengan Fallback Lokal"], "p1i-h2").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            'Pemodelan field dwibahasa sebagai objek { en, id } melalui src/lib/content.ts dengan "use cache", cacheLife("hours"), dan cacheTag() eksplisit menjaga build awal tetap lengkap meski env CMS belum diisi.',
          ],
          "p1i-b2"
        ),
        {
          _type: "codeBlock",
          _key: "p1i-code-content",
          language: "typescript",
          filename: "src/lib/content.ts",
          code: `import { cacheLife, cacheTag } from "next/cache";

export async function getBlogPostBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("posts", \`post:\${slug}\`);

  if (sanityClient) {
    const raw = await sanityClient.fetch(POST_BY_SLUG_QUERY, { slug });
    if (raw) {
      const mapped = mapBlogPost(raw);
      if (mapped) return mapped;
    }
  }

  return BLOG_POSTS.find((post) => post.slug === slug) ?? null;
}`,
        },
        ...toPortableText(["On-Demand Revalidation dengan Verifikasi HMAC"], "p1i-h3").map((b) => ({
          ...b,
          style: "h2",
        })),
        {
          _type: "codeBlock",
          _key: "p1i-code-revalidate",
          language: "typescript",
          filename: "src/app/api/revalidate/route.ts",
          code: `import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(request: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();
  if (!secret) {
    return NextResponse.json({ error: "Missing secret" }, { status: 500 });
  }

  const { isValidSignature, body } = await parseBody(request, secret);
  if (!isValidSignature || !body?._type) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (body._type === "post") {
    revalidateTag("posts", { expire: 0 });
    const slug = typeof body.slug === "string" ? body.slug : body.slug?.current;
    if (slug) revalidateTag(\`post:\${slug}\`, { expire: 0 });
  }

  return NextResponse.json({ revalidated: true, type: body._type });
}`,
        },
      ],
    },
  },
  {
    _id: "post-securing-serverless-contact-pipeline",
    _type: "post",
    title: {
      en: "Securing a Serverless Contact Pipeline: Resend, Turnstile, & Anti-Scraping",
      id: "Mengamankan Pipeline Kontak Serverless: Resend, Turnstile, & Anti-Scraping",
    },
    slug: { _type: "slug", current: "securing-serverless-contact-pipeline" },
    status: "published",
    featured: false,
    publishedAt: "2026-12-12T10:30:00.000Z",
    category: {
      _type: "reference",
      _ref: "category-devops-production-ops",
    },
    tags: ["Security", "Server Actions", "Turnstile", "Resend"],
    excerpt: {
      en: "A practical defense-in-depth blueprint for public contact forms using Zod validation, honeypots, Cloudflare Turnstile verification, and zero-exposure WhatsApp redirects.",
      id: "Cetak biru pertahanan berlapis untuk formulir kontak publik dengan validasi Zod, honeypot, verifikasi Cloudflare Turnstile, dan redirect WhatsApp anti-scraping.",
    },
    body: {
      en: [
        ...toPortableText(
          [
            "A public portfolio contact section attracts spam bots and scrapers. On fahdka.my.id, every submission passes through honeypot filtering, strict Zod validation, server-side Cloudflare Turnstile verification, and Resend using server-only secrets.",
          ],
          "p2e-intro"
        ),
        ...toPortableText(["Defense in Depth Before Sending Mail"], "p2e-h1").map((b) => ({
          ...b,
          style: "h2",
        })),
        {
          _type: "codeBlock",
          _key: "p2e-code-zod",
          language: "typescript",
          filename: "src/actions/contact.ts",
          code: `import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(), // Honeypot field
  turnstileToken: z.string().optional(),
});`,
        },
        ...toPortableText(["Anti-Scraping Redirect for WhatsApp"], "p2e-h2").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            "Instead of exposing a raw wa.me link in HTML/JSX, buttons link to /api/contact/whatsapp?locale=en which issues a 307 redirect with Cache-Control: no-store.",
          ],
          "p2e-b2"
        ),
        {
          _type: "codeBlock",
          _key: "p2e-code-wa",
          language: "typescript",
          filename: "src/app/api/contact/whatsapp/route.ts",
          code: `import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const phone = process.env.WHATSAPP_NUMBER?.replace(/\\D/g, "");
  if (!phone) {
    return NextResponse.json({ error: "Unavailable" }, { status: 404 });
  }

  const locale = request.nextUrl.searchParams.get("locale") === "id" ? "id" : "en";
  const text =
    locale === "id"
      ? "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id..."
      : "Hi Fahd, I saw your portfolio at fahdka.my.id...";

  const target = \`https://wa.me/\${phone}?text=\${encodeURIComponent(text)}\`;
  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}`,
        },
      ],
      id: [
        ...toPortableText(
          [
            "Bagian kontak pada portofolio publik selalu menjadi sasaran spam bot dan scraper. Di fahdka.my.id, setiap pengiriman melewati honeypot, validasi Zod ketat, verifikasi Cloudflare Turnstile server-side, dan Resend dengan secret server-only.",
          ],
          "p2i-intro"
        ),
        ...toPortableText(["Pertahanan Berlapis Sebelum Email Dikirim"], "p2i-h1").map((b) => ({
          ...b,
          style: "h2",
        })),
        {
          _type: "codeBlock",
          _key: "p2i-code-zod",
          language: "typescript",
          filename: "src/actions/contact.ts",
          code: `import { z } from "zod";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(150),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(0).optional(), // Honeypot field
  turnstileToken: z.string().optional(),
});`,
        },
        ...toPortableText(["Redirect Anti-Scraping untuk WhatsApp"], "p2i-h2").map((b) => ({
          ...b,
          style: "h2",
        })),
        ...toPortableText(
          [
            "Alih-alih menampilkan tautan mentah wa.me di HTML/JSX, tombol publik diarahkan ke /api/contact/whatsapp?locale=id yang mengembalikan redirect 307 dengan header Cache-Control: no-store.",
          ],
          "p2i-b2"
        ),
        {
          _type: "codeBlock",
          _key: "p2i-code-wa",
          language: "typescript",
          filename: "src/app/api/contact/whatsapp/route.ts",
          code: `import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const phone = process.env.WHATSAPP_NUMBER?.replace(/\\D/g, "");
  if (!phone) {
    return NextResponse.json({ error: "Unavailable" }, { status: 404 });
  }

  const locale = request.nextUrl.searchParams.get("locale") === "id" ? "id" : "en";
  const text =
    locale === "id"
      ? "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id..."
      : "Hi Fahd, I saw your portfolio at fahdka.my.id...";

  const target = \`https://wa.me/\${phone}?text=\${encodeURIComponent(text)}\`;
  return NextResponse.redirect(target, {
    status: 307,
    headers: { "Cache-Control": "no-store" },
  });
}`,
        },
      ],
    },
  },
];

async function run() {
  console.log(
    `Seeding ${DOCUMENTS.length} documents to Sanity project "${projectId}" (dataset: "${dataset}")...`
  );

  for (const doc of DOCUMENTS) {
    const result = await client.createIfNotExists(doc);
    console.log(`  ✓ ${result._type} -> ${result._id}`);
  }

  console.log("Done. Existing documents were preserved (idempotent run).");
}

run().catch((error) => {
  console.error("Failed to seed Sanity dataset:", error);
  process.exit(1);
});
