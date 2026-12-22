import { cacheLife, cacheTag } from "next/cache";
import { SERVICES } from "@/data/services";
import {
  getBlogPosts,
  getCertifications,
  getProjects,
  getSiteSettings,
} from "@/lib/content";
import { localize } from "@/types/portfolio";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id"
).replace(/\/+$/, "");

async function buildLlmsMarkdown(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag("siteSettings", "projects", "posts", "certifications");

  const [siteSettings, projects, posts, certifications] = await Promise.all([
    getSiteSettings(),
    getProjects(),
    getBlogPosts(),
    getCertifications(),
  ]);

  const ownerName = siteSettings.ownerName || "Fahd Khalaf Raissa";
  const heroSubheadline = localize(siteSettings.heroSubheadline, "en");

  const projectLines = projects.map((project) => {
    const title = localize(project.title, "en");
    const tagline = localize(project.tagline, "en");
    const role = localize(project.role, "en");
    return `- [${title}](${SITE_URL}/en/projects/${project.slug}): ${tagline} (${project.year}, ${role})`;
  });

  const postLines = posts.map((post) => {
    const title = localize(post.title, "en");
    const excerpt = localize(post.excerpt, "en");
    return `- [${title}](${SITE_URL}/en/blog/${post.slug}): ${excerpt}`;
  });

  const certificationLines = certifications.map((cert) => {
    const title = localize(cert.title, "en");
    const issueDate = localize(cert.issueDate, "en");
    const url = cert.credentialUrl || `${SITE_URL}/en/certifications`;
    return `- [${title}](${url}): ${cert.issuer} (${issueDate})`;
  });

  const socialLines = siteSettings.socialLinks.map(
    (link) => `- [${link.label}](${link.url}): ${link.handle}`
  );

  const serviceLines = SERVICES.map(
    (service) =>
      `- [${localize(service.title, "en")}](${SITE_URL}/en/services): ${localize(service.description, "en")}`
  );

  return [
    `# ${ownerName}`,
    "",
    `> Full-Stack Product Engineer — Batam, Indonesia (UTC+7). ${heroSubheadline}`,
    "",
    `Bilingual personal studio and engineering portfolio available in English ([fahdka.my.id/en](${SITE_URL}/en)) and Bahasa Indonesia ([fahdka.my.id/id](${SITE_URL}/id)). Information Technology undergraduate at Universitas Internasional Batam (2025–present) and Software Engineering graduate from SMK Negeri 7 Batam.`,
    "",
    "## Services",
    `- [Let's Build / Product Studio (EN)](${SITE_URL}/en/services): Service pillars and interactive scope builder to prepare a project brief.`,
    `- [Mulai Proyek / Layanan (ID)](${SITE_URL}/id/services): Pilar layanan dan scope builder interaktif untuk menyusun ringkasan proyek.`,
    ...serviceLines,
    "",
    "## Projects",
    `- [Projects Archive (EN)](${SITE_URL}/en/projects): Complete index of production systems and architecture case studies.`,
    `- [Arsip Proyek (ID)](${SITE_URL}/id/projects): Indeks lengkap sistem produksi dan studi kasus arsitektur.`,
    ...projectLines,
    "",
    "## Technical Blog",
    `- [Engineering Blog (EN)](${SITE_URL}/en/blog): Architecture breakdowns, production decisions, and engineering notes.`,
    `- [Blog Rekayasa (ID)](${SITE_URL}/id/blog): Bedah arsitektur, keputusan produksi, dan catatan teknis.`,
    ...postLines,
    "",
    "## Interactive Lab",
    `- [Craftsmanship Lab (EN)](${SITE_URL}/en/lab): Interactive experiments featuring a spring physics sandbox, 60fps spotlight shader canvas, and 60-30-10 design token & accessibility inspector.`,
    `- [Craftsmanship Lab (ID)](${SITE_URL}/id/lab): Eksperimen interaktif fisika spring, kanvas spotlight 60fps, serta inspektor token desain dan aksesibilitas reduced-motion.`,
    "",
    "## Certifications",
    `- [Certifications Archive (EN)](${SITE_URL}/en/certifications): Verified credentials and technical coursework.`,
    ...certificationLines,
    "",
    "## Contact",
    `- [Contact Form (EN)](${SITE_URL}/en#contact): Reach out for engineering roles, internships, or freelance projects.`,
    `- [Formulir Kontak (ID)](${SITE_URL}/id#contact): Hubungi untuk peluang engineering, magang, atau proyek freelance.`,
    ...socialLines,
    "",
  ].join("\n");
}

export async function GET() {
  const markdown = await buildLlmsMarkdown();

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
