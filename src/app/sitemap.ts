import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getProjects } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const staticPaths = ["", "/projects", "/certifications"];
  const projectPaths = projects.map((project) => `/projects/${project.slug}`);
  const allPaths = [...staticPaths, ...projectPaths];

  return routing.locales.flatMap((locale) =>
    allPaths.map((path) => ({
      url: `${SITE_URL}/${locale}${path}`,
      lastModified: new Date("2026-12-21"),
      changeFrequency: path === "" ? "weekly" : "monthly",
      priority: path === "" ? 1 : path.startsWith("/projects/") ? 0.85 : 0.8,
      alternates: {
        languages: {
          en: `${SITE_URL}/en${path}`,
          id: `${SITE_URL}/id${path}`,
        },
      },
    }))
  );
}
