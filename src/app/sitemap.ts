import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getBlogPosts, getProjects } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";
const STATIC_LAST_MODIFIED = new Date("2026-12-22T00:00:00.000Z");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, posts] = await Promise.all([
    getProjects(),
    getBlogPosts(),
  ]);

  const staticPaths = [
    "",
    "/services",
    "/projects",
    "/certifications",
    "/blog",
    "/lab",
  ];

  const entries: Array<{
    path: string;
    lastModified: Date;
    changeFrequency: "weekly" | "monthly";
    priority: number;
  }> = [
    ...staticPaths.map((path) => ({
      path,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency:
        path === "" || path === "/blog"
          ? ("weekly" as const)
          : ("monthly" as const),
      priority:
        path === ""
          ? 1
          : path === "/services"
            ? 0.9
            : path === "/blog" || path === "/lab"
              ? 0.85
              : 0.8,
    })),
    ...projects.map((project) => ({
      path: `/projects/${project.slug}`,
      lastModified: STATIC_LAST_MODIFIED,
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
    ...posts.map((post) => {
      const parsed = new Date(post.publishedAt);
      return {
        path: `/blog/${post.slug}`,
        lastModified: Number.isNaN(parsed.getTime())
          ? STATIC_LAST_MODIFIED
          : parsed,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      };
    }),
  ];

  return routing.locales.flatMap((locale) =>
    entries.map((entry) => ({
      url: `${SITE_URL}/${locale}${entry.path}`,
      lastModified: entry.lastModified,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: {
        languages: {
          en: `${SITE_URL}/en${entry.path}`,
          id: `${SITE_URL}/id${entry.path}`,
        },
      },
    }))
  );
}
