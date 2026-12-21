import type { MetadataRoute } from "next";
import { PROJECTS } from "@/data/projects";
import { routing } from "@/i18n/routing";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/projects", "/certifications"];
  const projectPaths = PROJECTS.map((project) => `/projects/${project.slug}`);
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
