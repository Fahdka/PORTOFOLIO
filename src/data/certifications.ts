import type { CertificationItem } from "@/types/portfolio";

export const CERTIFICATIONS: readonly CertificationItem[] = [
  {
    id: "cert-toeic-695",
    title: {
      en: "TOEIC — Score 695",
      id: "TOEIC — Skor 695",
    },
    issuer: "English Learning Centre, Universitas Internasional Batam (UIB)",
    category: "language_general",
    issueDate: {
      en: "Apr 2026",
      id: "Apr 2026",
    },
    certificateImage: null,
    summary: {
      en: "Verified institutional TOEIC English proficiency score (695) supporting bilingual technical documentation and collaboration.",
      id: "Skor kemahiran bahasa Inggris TOEIC institusional terverifikasi (695) yang mendukung dokumentasi teknis dan kolaborasi dwibahasa.",
    },
    featured: true,
    order: 1,
  },
  {
    id: "cert-ukk-rpl",
    title: {
      en: "Skill Competency Examination (UKK) — Software Engineering",
      id: "Uji Kompetensi Keahlian (UKK) — Rekayasa Perangkat Lunak",
    },
    issuer: "SMK Negeri 7 Batam",
    category: "web_engineering",
    issueDate: {
      en: "Oct 2024",
      id: "Okt 2024",
    },
    certificateImage: null,
    summary: {
      en: "Completed practical software engineering competency assessment with a Highly Competent predicate.",
      id: "Menyelesaikan asesmen kompetensi praktik Rekayasa Perangkat Lunak dengan predikat Sangat Kompeten (Highly Competent).",
    },
    featured: true,
    order: 2,
  },
  {
    id: "cert-cisco-networking",
    title: {
      en: "IT & Networking Certifications",
      id: "Sertifikasi IT & Networking",
    },
    issuer: "Cisco Networking Academy",
    category: "cloud_devops",
    issueDate: {
      en: "Digital Certificate",
      id: "Sertifikat Digital",
    },
    certificateImage: null,
    summary: {
      en: "Foundational IT essentials and computer networking credentials issued through Cisco Networking Academy.",
      id: "Sertifikasi dasar teknologi informasi dan jaringan komputer dari Cisco Networking Academy.",
    },
    featured: true,
    order: 3,
  },
  {
    id: "cert-pkl-imk",
    title: {
      en: "Practical Work / Internship Certificate (PKL)",
      id: "Sertifikat Praktik Kerja Lapangan (PKL)",
    },
    issuer: "PT Inovasi Muda Kreatif",
    category: "language_general",
    issueDate: {
      en: "Apr 2025",
      id: "Apr 2025",
    },
    certificateImage: null,
    summary: {
      en: "Completed vocational industry internship placement producing digital promotional content from October 2024 to April 2025.",
      id: "Menyelesaikan program magang industri (PKL) produksi konten promosi digital pada periode Oktober 2024 hingga April 2025.",
    },
    featured: true,
    order: 4,
  },
];

export function getFeaturedCertifications(): readonly CertificationItem[] {
  return CERTIFICATIONS.filter((cert) => cert.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 4);
}
