import { ArrowDownRight, ArrowRight, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  CvStatusPill,
  HeroStage,
  type HeroFeaturedCard,
} from "@/components/sections/hero-stage";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { getFeaturedProjects, getSiteSettings } from "@/lib/content";
import { localize } from "@/types/portfolio";

type HeroProps = {
  locale: AppLocale;
};

function Sparkle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z" />
    </svg>
  );
}

export async function Hero({ locale }: HeroProps) {
  const [t, tStatus, siteSettings, featured] = await Promise.all([
    getTranslations("Hero"),
    getTranslations("Projects.status"),
    getSiteSettings(),
    getFeaturedProjects(),
  ]);

  const activeCvUrl =
    locale === "id"
      ? (siteSettings.cvFileIdUrl ?? siteSettings.cvFileEnUrl)
      : (siteSettings.cvFileEnUrl ?? siteSettings.cvFileIdUrl);

  const stageCards: HeroFeaturedCard[] = featured.map((project, index) => ({
    slug: project.slug,
    indexNumber: project.indexNumber,
    shortTitle: localize(project.shortTitle, locale),
    tagline: localize(project.tagline, locale),
    year: project.year,
    deploymentStatus: project.deploymentStatus,
    statusLabel: tStatus(project.deploymentStatus),
    previewHighlights: project.metrics.slice(0, 3).map((m) => m.value),
    tiltClass: index === 0 ? "lg:-rotate-[2.5deg]" : "lg:rotate-[2deg]",
    tiltBadge: index === 0 ? "-2.5°" : "+2°",
  }));

  return (
    <section className="mx-auto max-w-6xl px-4 pt-28 pb-20 sm:px-6 sm:pt-36 sm:pb-24">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Headline with subtle gold micro-sparkles */}
        <div className="relative inline-flex items-center justify-center px-6 sm:px-10">
          <Sparkle className="text-gold-bright/90 absolute -top-2 left-0 h-4 w-4 sm:h-5 sm:w-5" />
          <Sparkle className="text-gold-bright/70 absolute -right-0.5 bottom-0.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
          <h1 className="font-display text-foreground text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl lg:text-7xl">
            {siteSettings.heroHeadline || t("headline")}
          </h1>
        </div>

        {/* Luminous Gold Role Badge */}
        <div className="mt-5">
          <span className="cta-luminous-gold gold-glow inline-flex max-w-full items-center gap-2 rounded-full px-4 py-1.5 text-center font-mono text-[11px] font-bold tracking-[0.12em] uppercase sm:px-5 sm:py-2 sm:text-xs">
            <Sparkle className="h-3 w-3 opacity-80" />
            <span>
              {localize(siteSettings.heroBadge, locale) || t("roleBadge")}
            </span>
            <Sparkle className="h-3 w-3 opacity-80" />
          </span>
        </div>

        {/* Subheadline */}
        <p className="text-muted mt-6 max-w-2xl text-base leading-relaxed sm:text-lg">
          {localize(siteSettings.heroSubheadline, locale) || t("subheadline")}
        </p>

        {/* Action Row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/#works"
            data-cursor="pointer"
            className="cta-luminous-gold gold-glow group focus-visible:ring-gold-bright inline-flex h-11 items-center gap-2 rounded-full px-6 text-sm font-bold transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <span>{t("ctaPrimary")}</span>
            <ArrowDownRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
              aria-hidden="true"
            />
          </Link>

          <Link
            href="/#contact"
            data-cursor="pointer"
            className="border-border-strong bg-glass text-foreground hover:border-gold-core/50 focus-visible:ring-gold-bright group inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold backdrop-blur-md transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <span>{t("ctaSecondary")}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>

          {siteSettings.showCvButton &&
            (activeCvUrl ? (
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                data-cursor="pointer"
                className="border-gold-core/45 bg-surface/80 text-foreground hover:border-gold-bright hover:text-gold-text focus-visible:ring-gold-bright inline-flex h-11 items-center gap-2 rounded-full border px-4 font-mono text-xs font-medium backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <Download
                  className="text-gold-text h-3.5 w-3.5"
                  aria-hidden="true"
                />
                <span>{t("downloadCv")}</span>
              </a>
            ) : (
              <CvStatusPill
                label={t("cvLabel")}
                note={
                  localize(siteSettings.cvPlaceholderNote, locale) ||
                  t("cvNote")
                }
              />
            ))}
        </div>
      </div>

      {/* Interactive Stickers + Featured Tilted Cards Stage */}
      <HeroStage
        cards={stageCards}
        dragHint={t("dragHint")}
        featuredLabel={t("featuredLabel")}
      />
    </section>
  );
}
