import { ArrowRight, BookOpen, FlaskConical } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import {
  EditorialHeading,
  SectionReveal,
  StaggerItem,
} from "@/components/motion/reveal";
import { ProjectCard } from "@/components/projects/project-card";
import type { AppLocale } from "@/i18n/routing";
import { getProjects } from "@/lib/content";

type SelectedWorksProps = {
  locale: AppLocale;
};

export async function SelectedWorks({ locale }: SelectedWorksProps) {
  const [t, projects] = await Promise.all([
    getTranslations("Projects"),
    getProjects(),
  ]);

  return (
    <section
      id="works"
      className="mx-auto max-w-6xl scroll-mt-12 px-4 py-12 sm:scroll-mt-10 sm:px-6 sm:py-16 lg:scroll-mt-7 lg:py-20"
    >
      <SectionReveal>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 md:flex-row md:items-end md:gap-6">
          <div className="min-w-0 flex-1">
            <span className="text-gold-text block font-sans text-xs font-semibold tracking-wide">
              {t("eyebrow")}
            </span>
            <EditorialHeading className="font-display text-ink mt-2.5 mb-3 text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl sm:leading-[1.12] lg:text-[2.75rem] lg:leading-[1.12]">
              {t("heading")}
            </EditorialHeading>
            <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-nowrap">
            <SmartLink
              href="/projects"
              data-cursor="pointer"
              className="border-border-strong bg-surface/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press group focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-sans text-xs font-semibold whitespace-nowrap backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("viewAll")}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </SmartLink>

            <SmartLink
              href="/blog"
              data-cursor="pointer"
              className="border-border-subtle bg-canvas/80 text-muted hover:border-gold-core/40 hover:text-foreground tactile-press focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 font-sans text-xs font-medium whitespace-nowrap backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <BookOpen
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{t("blogQuickLink")}</span>
            </SmartLink>

            <SmartLink
              href="/lab"
              data-cursor="pointer"
              className="border-border-subtle bg-canvas/80 text-muted hover:border-gold-core/40 hover:text-foreground tactile-press focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 font-sans text-xs font-medium whitespace-nowrap backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <FlaskConical
                className="h-3.5 w-3.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span>{t("labQuickLink")}</span>
            </SmartLink>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-7">
          {projects.map((project, index) => (
            <StaggerItem key={project.id} index={index} className="h-full">
              <ProjectCard project={project} locale={locale} />
            </StaggerItem>
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
