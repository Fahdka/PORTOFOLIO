import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ProjectCard } from "@/components/projects/project-card";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";

type ProjectsPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ProjectsPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Projects" });

  return {
    title: `${t("archiveTitle")} — Fahd Khalaf Raissa`,
    description: t("archiveSubtitle"),
    alternates: {
      canonical: `/${locale}/projects`,
      languages: {
        en: "/en/projects",
        id: "/id/projects",
      },
    },
  };
}

export default async function ProjectsArchivePage({
  params,
}: ProjectsPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;
  const [t, projects] = await Promise.all([
    getTranslations("Projects"),
    getProjects(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 sm:pt-36">
      <Link
        href="/"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backHome")}</span>
      </Link>

      <header className="mt-6 mb-12 space-y-3">
        <span className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
          {t("eyebrow")}
        </span>
        <h1 className="font-display text-foreground text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {t("archiveTitle")}
        </h1>
        <p className="text-muted max-w-[65ch] text-base leading-relaxed">
          {t("archiveSubtitle")}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            locale={typedLocale}
          />
        ))}
      </div>
    </div>
  );
}
