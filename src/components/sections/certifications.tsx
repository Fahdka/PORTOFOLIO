import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CertificationsGrid } from "@/components/certifications/certifications-grid";
import { SmartLink } from "@/components/layout/smart-link";
import { EditorialHeading, SectionReveal } from "@/components/motion/reveal";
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
      className="mx-auto max-w-6xl scroll-mt-12 overflow-x-clip px-4 py-12 sm:scroll-mt-10 sm:px-6 sm:py-16 lg:scroll-mt-7 lg:py-20"
    >
      <SectionReveal>
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:mb-10 sm:flex-row sm:items-end">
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
