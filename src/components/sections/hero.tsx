import { ArrowDownRight, ArrowRight, Download } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import { Magnetic } from "@/components/ui/magnetic";
import {
  CvStatusPill,
  HeroStage,
  type HeroFeaturedCard,
} from "@/components/sections/hero-stage";
import type { AppLocale } from "@/i18n/routing";
import { getFeaturedProjects, getSiteSettings } from "@/lib/content";
import { localize } from "@/types/portfolio";

type HeroProps = {
  locale: AppLocale;
};

function normalizeHeadline(
  rawHeadline: string | undefined,
  ownerName: string,
  fallback: string
): string {
  const candidate = rawHeadline?.trim();
  if (!candidate) return fallback;
  if (candidate.toUpperCase() === ownerName.toUpperCase()) {
    return ownerName;
  }
  return candidate;
}

function normalizeMetricDisplay(value: string): string {
  if (value === "225 / 225") return "225/225 Tests";
  return value;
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

  const headline = normalizeHeadline(
    siteSettings.heroHeadline,
    siteSettings.ownerName,
    t("headline")
  );

  const stageCards: HeroFeaturedCard[] = featured.map((project) => ({
    slug: project.slug,
    title: localize(project.title, locale),
    tagline: localize(project.tagline, locale),
    year: project.year,
    deploymentStatus: project.deploymentStatus,
    statusLabel: tStatus(project.deploymentStatus),
    previewHighlights: project.metrics
      .slice(0, 3)
      .map((m) => normalizeMetricDisplay(m.value)),
  }));

  return (
    <section className="mx-auto max-w-6xl px-4 pt-28 pb-16 sm:px-6 sm:pt-32 sm:pb-24">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Headline stays opacity:1 on initial paint for optimal LCP */}
        <h1 className="font-display text-foreground text-4xl font-extrabold tracking-[-0.03em] sm:text-6xl lg:text-[4.5rem] lg:leading-[1.05]">
          {headline}
        </h1>

        {/* Refined Role Pill */}
        <div className="mt-5">
          <span className="border-gold-core/40 bg-gold-core/10 text-gold-text inline-flex max-w-full items-center rounded-full border px-4 py-1.5 text-center font-sans text-xs font-semibold tracking-wide sm:px-5 sm:text-[13px]">
            {localize(siteSettings.heroBadge, locale) || t("roleBadge")}
          </span>
        </div>

        {/* Subheadline */}
        <p className="text-muted mt-6 max-w-2xl font-sans text-base leading-relaxed sm:text-lg">
          {localize(siteSettings.heroSubheadline, locale) || t("subheadline")}
        </p>

        {/* Mobile-Native Full-Width CTA Stack / Desktop Inline Row */}
        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
          <Magnetic className="w-full sm:w-auto">
            <SmartLink
              href="/#works"
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow tactile-press group focus-visible:ring-gold-bright inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 font-sans text-sm font-semibold outline-none hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-11 sm:w-auto"
            >
              <span className="relative z-10">{t("ctaPrimary")}</span>
              <ArrowDownRight
                className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </SmartLink>
          </Magnetic>

          <Magnetic className="w-full sm:w-auto">
            <SmartLink
              href="/#contact"
              data-cursor="pointer"
              className="border-border-strong bg-glass text-foreground hover:border-gold-core/50 focus-visible:ring-gold-bright tactile-press group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border px-5 font-sans text-sm font-semibold backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:outline-none sm:h-11 sm:w-auto"
            >
              <span>{t("ctaSecondary")}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </SmartLink>
          </Magnetic>

          {siteSettings.showCvButton &&
            (activeCvUrl ? (
              <a
                href={activeCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                data-cursor="pointer"
                className="border-gold-core/45 bg-surface/80 text-foreground hover:border-gold-bright hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border px-4 font-sans text-xs font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none sm:h-11 sm:w-auto"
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

      {/* Interactive Stack Pills + Clean Editorial Featured Case Cards */}
      <HeroStage
        cards={stageCards}
        dragHint={t("dragHint")}
        featuredLabel={t("featuredLabel")}
      />
    </section>
  );
}
