import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import { HeroStage } from "@/components/sections/hero-stage";
import { Magnetic } from "@/components/ui/magnetic";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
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

export async function Hero({ locale }: HeroProps) {
  const [t, siteSettings] = await Promise.all([
    getTranslations("Hero"),
    getSiteSettings(),
  ]);

  const headline = normalizeHeadline(
    siteSettings.heroHeadline,
    siteSettings.ownerName,
    t("headline")
  );
  const roleLabel =
    localize(siteSettings.heroBadge, locale) || t("roleBadge");

  return (
    <HeroStage
      dragHintDesktop={t("dragHintDesktop")}
      dragHintMobile={t("dragHintMobile")}
      resetLayoutLabel={t("resetLayout")}
    >
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        {/* Human Identity Pill (links cleanly to #about, no green status dot) */}
        <SmartLink
          href="/#about"
          data-cursor="pointer"
          className="border-border-strong bg-glass text-foreground/90 hover:border-gold-core/45 focus-visible:ring-gold-bright tactile-press mb-6 inline-flex max-w-full items-center gap-2.5 rounded-full border py-1 pr-4 pl-1.5 font-sans text-xs font-medium backdrop-blur-md outline-none focus-visible:ring-2 focus-visible:outline-none sm:text-[13px]"
          style={{ boxShadow: "var(--shadow-pill)" }}
        >
          {siteSettings.profileImage ? (
            <span className="border-border-subtle relative h-6 w-6 shrink-0 overflow-hidden rounded-full border sm:h-7 sm:w-7">
              <Image
                src={siteSettings.profileImage}
                alt={siteSettings.ownerName}
                fill
                sizes="28px"
                className="object-cover"
              />
            </span>
          ) : (
            <span className="border-gold-core/40 bg-gold-core/15 text-gold-text font-display flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[10px] font-extrabold tracking-tight sm:h-7 sm:w-7 sm:text-[11px]">
              {siteSettings.monogram}
            </span>
          )}
          <span className="truncate">
            <span className="text-muted">{t("identityLocation")}</span>
            <span aria-hidden="true" className="text-border-strong mx-1.5">
              ·
            </span>
            <span className="text-foreground font-medium">{roleLabel}</span>
          </span>
        </SmartLink>

        {/* Headline stays opacity:1 on initial paint for optimal LCP */}
        <h1 className="font-display from-foreground via-foreground to-gold-text dark:to-gold-bright bg-gradient-to-r bg-clip-text text-[2.65rem] leading-[1.06] font-extrabold tracking-[-0.035em] text-transparent sm:text-6xl lg:text-[4.75rem]">
          {headline}
        </h1>

        {/* Subheadline */}
        <p className="text-muted mt-5 max-w-2xl font-sans text-base leading-relaxed sm:mt-6 sm:text-lg">
          {localize(siteSettings.heroSubheadline, locale) || t("subheadline")}
        </p>

        {/* Single Primary CTA */}
        <div className="mt-8 w-full sm:w-auto">
          <Magnetic className="w-full sm:w-auto">
            <SmartLink
              href="/#works"
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow tactile-press group focus-visible:ring-gold-bright inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-7 font-sans text-sm font-semibold outline-none hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none sm:h-11 sm:w-auto"
            >
              <span className="relative z-10">{t("ctaPrimary")}</span>
              <ArrowDown
                className="relative z-10 h-4 w-4 transition-transform group-hover:translate-y-0.5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </SmartLink>
          </Magnetic>
        </div>
      </div>
    </HeroStage>
  );
}
