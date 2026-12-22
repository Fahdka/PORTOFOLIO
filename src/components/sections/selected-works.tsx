import { ArrowRight, BookOpen, MoveHorizontal } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import { SectionReveal } from "@/components/motion/reveal";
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
      className="mx-auto max-w-6xl scroll-mt-7 overflow-x-clip px-4 py-20 sm:scroll-mt-3 sm:px-6 sm:py-24"
    >
      <SectionReveal>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
              {t("eyebrow")}
            </span>
            <h2 className="font-display text-foreground text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
              {t("heading")}
            </h2>
            <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <SmartLink
              href="/projects"
              data-cursor="pointer"
              className="border-border-strong bg-surface/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press group focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-sans text-xs font-semibold backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("viewAll")}</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </SmartLink>

            <SmartLink
              href="/blog"
              data-cursor="pointer"
              className="border-border-subtle bg-canvas/80 text-muted hover:border-gold-core/40 hover:text-foreground tactile-press focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 font-sans text-xs font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("blogQuickLink")}</span>
            </SmartLink>
          </div>
        </div>

        {/* Mobile Swipe Gesture Hint */}
        <p className="text-muted mb-3 flex items-center gap-1.5 font-sans text-xs md:hidden">
          <MoveHorizontal
            className="text-gold-text h-3.5 w-3.5 shrink-0"
            aria-hidden="true"
          />
          <span>{t("swipeHint")}</span>
        </p>

        {/* Mobile: Horizontal Snap Deck | Desktop: 2-Column Editorial Grid */}
        <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0">
          {projects.map((project) => (
            <div
              key={project.id}
              className="w-[85vw] max-w-[360px] shrink-0 snap-center transition-transform duration-150 active:scale-[0.97] md:w-auto md:max-w-none md:shrink md:active:scale-100"
            >
              <ProjectCard project={project} locale={locale} />
            </div>
          ))}
        </div>
      </SectionReveal>
    </section>
  );
}
