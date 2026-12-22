import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CertificationsGrid } from "@/components/certifications/certifications-grid";
import { SmartLink } from "@/components/layout/smart-link";
import { MaskedHeading, SectionReveal } from "@/components/motion/reveal";
import type { AppLocale } from "@/i18n/routing";
import { getFeaturedCertifications } from "@/lib/content";

type CertificationsProps = {
  locale: AppLocale;
};

export async function Certifications({ locale }: CertificationsProps) {
  const [t, featured] = await Promise.all([
    getTranslations("Certifications"),
    getFeaturedCertifications(),
  ]);

  return (
    <section
      id="certifications"
      className="mx-auto max-w-6xl scroll-mt-12 overflow-x-clip px-4 py-14 sm:scroll-mt-7 sm:px-6 sm:py-20 lg:scroll-mt-3 lg:py-24"
    >
      <SectionReveal>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
          <div className="space-y-2.5">
            <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
              {t("eyebrow")}
            </span>
            <MaskedHeading className="font-display text-foreground text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-[2.75rem] lg:leading-[1.12]">
              {t("heading")}
            </MaskedHeading>
            <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
              {t("subtitle")}
            </p>
          </div>

          <SmartLink
            href="/certifications"
            data-cursor="pointer"
            className="border-border-strong bg-surface/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press group focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-sans text-xs font-semibold backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
          >
            <span>{t("viewAll")}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </SmartLink>
        </div>

        <CertificationsGrid
          items={featured}
          locale={locale}
          layout="rail"
          railDirection="right"
        />

        <p className="text-muted mt-6 font-sans text-xs leading-relaxed">
          {t("upcomingNote")}
        </p>
      </SectionReveal>
    </section>
  );
}
