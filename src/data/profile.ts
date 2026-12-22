import type { SiteSettingsData, SkillGroup } from "@/types/portfolio";

export const SITE_SETTINGS: SiteSettingsData = {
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
  heroHeadline: "Fahd Khalaf Raissa",
  heroBadge: {
    en: "Full-Stack Product Engineer",
    id: "Full-Stack Product Engineer",
  },
  heroSubheadline: {
    en: "Building end-to-end web products—from resilient backend architecture and database design to tactile, high-performance interfaces.",
    id: "Merancang dan membangun produk web end-to-end—dari arsitektur backend dan pemodelan database yang tangguh hingga antarmuka interaktif berperforma tinggi.",
  },
  aboutBio: {
    en: [
      "I am Fahd Khalaf Raissa, an Information Technology undergraduate at Universitas Internasional Batam (2025–present) and a Software Engineering graduate from SMK Negeri 7 Batam (89.15 average).",
      "I focus on Full-Stack Product Engineering—spanning GraphQL/REST APIs, PostgreSQL modeling, stateless authentication, interactive UI craft, and self-hosted Linux VPS deployment. Balancing full-time operational work alongside evening university studies has trained me to ship with strict attention to detail, clear documentation, and production accountability.",
    ],
    id: [
      "Saya Fahd Khalaf Raissa, mahasiswa S1 Teknologi Informasi di Universitas Internasional Batam (2025–sekarang) dan lulusan Rekayasa Perangkat Lunak (RPL) SMK Negeri 7 Batam (rata-rata 89,15).",
      "Fokus utama saya adalah Full-Stack Product Engineering—mencakup perancangan API GraphQL/REST, pemodelan database PostgreSQL, keamanan autentikasi, antarmuka interaktif, hingga deployment VPS Linux mandiri. Menjalani kerja penuh waktu sambil kuliah malam membentuk kebiasaan kerja saya agar selalu rapi, teliti terhadap data, patuh SOP, dan tuntas sampai tahap produksi.",
    ],
  },
  statusHighlights: {
    en: [
      "B.Sc. Information Technology · UIB (Evening Class)",
      "Full-Time Admin Warehouse · PT Kiens Kapupon Internasional",
      "SMKN 7 Batam Software Engineering · 89.15 Avg",
    ],
    id: [
      "S1 Teknologi Informasi · UIB (Kelas Malam)",
      "Admin Warehouse Full-Time · PT Kiens Kapupon Internasional",
      "RPL SMKN 7 Batam · Rata-Rata 89,15",
    ],
  },
  profileImage: null,
  showPublicEmail: true,
  showWhatsappButton: true,
  whatsappDefaultMessage: {
    en: "Hi Fahd, I saw your portfolio at fahdka.my.id and would like to discuss...",
    id: "Halo Fahd, saya melihat portofolio Anda di fahdka.my.id dan ingin berdiskusi...",
  },
  socialLinks: [
    {
      platform: "github",
      label: "GitHub",
      handle: "@Fahdka",
      url: "https://github.com/Fahdka",
      priority: "primary",
    },
    {
      platform: "linkedin",
      label: "LinkedIn",
      handle: "Fahd Khalaf Raissa",
      url: "https://www.linkedin.com/in/fahd-khalaf-raissa-850674387",
      priority: "primary",
    },
    {
      platform: "instagram",
      label: "Instagram",
      handle: "@fhd.moonc",
      url: "https://www.instagram.com/fhd.moonc",
      priority: "secondary",
    },
  ],
  cvFileIdUrl: null,
  cvFileEnUrl: null,
  showCvButton: true,
  cvPlaceholderNote: {
    en: "Full CV includes personal contact details and credential IDs. Request verified access to receive the latest EN or ID PDF directly.",
    id: "CV lengkap memuat detail kontak pribadi dan ID kredensial. Ajukan akses terverifikasi untuk menerima PDF terbaru versi ID atau EN secara langsung.",
  },
};

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    id: "core-frontend",
    tier: "core",
    domain: "frontend",
    label: {
      en: "Frontend",
      id: "Frontend",
    },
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
    id: "core-backend",
    tier: "core",
    domain: "backend",
    label: {
      en: "Backend & API",
      id: "Backend & API",
    },
    items: ["Node.js", "Express.js", "GraphQL (Apollo Server v5)", "Zod"],
  },
  {
    id: "core-database",
    tier: "core",
    domain: "database",
    label: {
      en: "Database & Tools",
      id: "Database & Tools",
    },
    items: ["PostgreSQL (Supabase)", "SQL", "Git/GitHub", "Beekeeper Studio"],
  },
  {
    id: "core-infra",
    tier: "core",
    domain: "infra",
    label: {
      en: "Infra & Auth",
      id: "Infra & Auth",
    },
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
    id: "exploring-modern-web",
    tier: "exploring",
    domain: "modern_web",
    label: {
      en: "Modern Web & Motion",
      id: "Modern Web & Motion",
    },
    items: [
      "Next.js (App Router)",
      "Motion (Framer Motion)",
      "GSAP",
      "Lenis",
      "Sanity CMS",
    ],
  },
  {
    id: "exploring-ai-cloud",
    tier: "exploring",
    domain: "ai_cloud",
    label: {
      en: "AI, Cloud & Others",
      id: "AI, Cloud & Lainnya",
    },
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
];
