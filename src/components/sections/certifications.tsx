import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { CertificationsGrid } from "@/components/certifications/certifications-grid";
import { Link } from "@/i18n/navigation";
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
      className="mx-auto max-w-6xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <span className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
            {t("eyebrow")}
          </span>
          <h2 className="font-display text-foreground text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
            {t("heading")}
          </h2>
          <p className="text-muted max-w-[60ch] text-sm leading-relaxed sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <Link
          href="/certifications"
          data-cursor="pointer"
          className="border-border-strong bg-surface/80 text-foreground hover:border-gold-core/50 hover:text-gold-text group focus-visible:ring-gold-bright inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs font-medium backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <span>{t("viewAll")}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </div>

      <CertificationsGrid items={featured} locale={locale} />

      <p className="text-muted mt-6 font-mono text-[11px] leading-relaxed">
        {t("upcomingNote")}
      </p>
    </section>
  );
}
