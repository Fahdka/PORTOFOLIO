import type { ExperienceItem } from "@/types/portfolio";

export const EXPERIENCES: readonly ExperienceItem[] = [
  {
    id: "work-kiens-warehouse",
    category: "work",
    title: {
      en: "Admin Warehouse (Full-Time)",
      id: "Admin Warehouse (Full-Time)",
    },
    organization: "PT Kiens Kapupon Internasional",
    location: "Batam, Indonesia",
    period: {
      en: "May 2026 – Present",
      id: "Mei 2026 – Sekarang",
    },
    isCurrent: true,
    highlights: {
      en: [
        "Manage daily inventory tracking via internal systems and Microsoft Excel with strict data accuracy.",
        "Execute routine stock opname cycles, Delivery Order (Surat Jalan) issuance, and invoice verification.",
        "Maintain SOP compliance and structured documentation while balancing full-time work with evening IT university classes.",
      ],
      id: [
        "Mengelola pencatatan stok harian via sistem internal dan Microsoft Excel dengan ketelitian data tinggi.",
        "Menjalankan stock opname rutin, penerbitan Surat Jalan (Delivery Order), dan verifikasi faktur.",
        "Menjaga kepatuhan SOP serta kerapian dokumentasi sambil menjalankan kuliah malam S1 Teknologi Informasi.",
      ],
    },
    order: 1,
  },
  {
    id: "org-hmps-secretary-2",
    category: "organization",
    title: {
      en: "Secretary 2",
      id: "Sekretaris 2",
    },
    organization: "HMPS TI Universitas Internasional Batam",
    location: "Batam, Indonesia",
    period: {
      en: "2026",
      id: "2026",
    },
    isCurrent: true,
    highlights: {
      en: [
        "Coordinate association administration, meeting minutes, and structured official documentation.",
        "Prepared the accountability report (LPJ) for Funday Program Studi Teknologi Informasi 2026 (Pantai Melayu, Batam, Nov 2026).",
      ],
      id: [
        "Mengelola administrasi himpunan, notulensi rapat, dan dokumentasi resmi organisasi.",
        "Menyusun LPJ Funday Program Studi Teknologi Informasi 2026 (Pantai Melayu, Batam, Nov 2026).",
      ],
    },
    order: 2,
  },
  {
    id: "org-hmps-research-training",
    category: "organization",
    title: {
      en: "Member — Research & Training Division",
      id: "Anggota Divisi Research & Training",
    },
    organization: "HMPS TI Universitas Internasional Batam",
    location: "Batam, Indonesia",
    period: {
      en: "Active Member",
      id: "Anggota Aktif",
    },
    isCurrent: true,
    highlights: {
      en: [
        "Contribute to technical skill development and collaborative IT projects focused on Web and IoT tracks.",
      ],
      id: [
        "Berperan dalam pengembangan keterampilan teknis dan proyek kolaboratif IT pada bidang Web dan IoT.",
      ],
    },
    order: 3,
  },
  {
    id: "edu-uib-it",
    category: "education",
    title: {
      en: "B.Sc. in Information Technology",
      id: "S1 Teknologi Informasi",
    },
    organization: "Universitas Internasional Batam (UIB)",
    location: "Batam, Indonesia",
    period: {
      en: "2025 – Present",
      id: "2025 – Sekarang",
    },
    isCurrent: true,
    highlights: {
      en: [
        "Pursuing evening undergraduate studies in Information Technology alongside full-time operational work.",
      ],
      id: [
        "Menempuh pendidikan S1 Teknologi Informasi kelas malam paralel dengan pekerjaan penuh waktu.",
      ],
    },
    order: 4,
  },
  {
    id: "work-imk-pkl",
    category: "work",
    title: {
      en: "Content Creator (PKL / Internship)",
      id: "Content Creator (PKL / Magang)",
    },
    organization: "PT Inovasi Muda Kreatif",
    location: "PT Kiens Kapupon Internasional Placement · Batam",
    period: {
      en: "Oct 2024 – Apr 2025",
      id: "Okt 2024 – Apr 2025",
    },
    isCurrent: false,
    highlights: {
      en: [
        "Produced digital promotional content aligned with company brand guidelines and production schedules.",
      ],
      id: [
        "Memproduksi konten promosi digital sesuai pedoman brand dan jadwal produksi perusahaan.",
      ],
    },
    order: 5,
  },
  {
    id: "org-laskobar-pid",
    category: "organization",
    title: {
      en: "Public Information & Documentation Officer",
      id: "Public Information & Documentation Officer",
    },
    organization: "Paskibra (LASKOBAR) SMK Negeri 7 Batam",
    location: "Batam, Indonesia",
    period: {
      en: "Sep 2023 – Oct 2024",
      id: "Sep 2023 – Okt 2024",
    },
    isCurrent: false,
    highlights: {
      en: [
        "Managed event documentation, administrative data archiving, and cross-division communication coordination.",
      ],
      id: [
        "Mengelola dokumentasi kegiatan, pengarsipan data administratif, dan koordinasi komunikasi lintas divisi.",
      ],
    },
    order: 6,
  },
  {
    id: "edu-smkn7-rpl",
    category: "education",
    title: {
      en: "Software Engineering (RPL)",
      id: "Rekayasa Perangkat Lunak (RPL)",
    },
    organization: "SMK Negeri 7 Batam",
    location: "Batam, Indonesia",
    period: {
      en: "2022 – 2025",
      id: "2022 – 2025",
    },
    isCurrent: false,
    highlights: {
      en: [
        "Graduated with an 89.15 average grade and earned Highly Competent status in the Software Engineering Competency Exam (UKK).",
      ],
      id: [
        "Lulus dengan nilai rata-rata 89,15 dan meraih predikat Sangat Kompeten pada Uji Kompetensi Keahlian (UKK) RPL.",
      ],
    },
    order: 7,
  },
];
