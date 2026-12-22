import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, BookOpen, Briefcase } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import { ScopeBuilder } from "@/components/services/scope-builder";
import { SERVICES } from "@/data/services";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { safeJsonLd } from "@/lib/sanitize";
import { localize } from "@/types/portfolio";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id"
).replace(/\/+$/, "");

type ServicesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: ServicesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const typedLocale = (locale === "id" ? "id" : "en") as AppLocale;
  const t = await getTranslations({ locale: typedLocale, namespace: "Services" });

  return {
    title: `${t("metaTitle")} — Fahd Khalaf Raissa`,
    description: t("metaDescription"),
    alternates: {
      canonical: `/${typedLocale}/services`,
      languages: {
        en: "/en/services",
        id: "/id/services",
      },
    },
    openGraph: {
      title: `${t("metaTitle")} — Fahd Khalaf Raissa`,
      description: t("metaDescription"),
      url: `${SITE_URL}/${typedLocale}/services`,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${t("metaTitle")} — Fahd Khalaf Raissa`,
      description: t("metaDescription"),
    },
  };
}

export default async function ServicesPage({ params }: ServicesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = (locale === "id" ? "id" : "en") as AppLocale;

  const [t, siteSettings] = await Promise.all([
    getTranslations("Services"),
    getSiteSettings(),
  ]);

  const showWhatsapp =
    siteSettings.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("metaTitle"),
    description: t("metaDescription"),
    url: `${SITE_URL}/${typedLocale}/services`,
    provider: {
      "@type": "Person",
      name: siteSettings.ownerName,
      url: SITE_URL,
      jobTitle: "Full-Stack Product Engineer",
    },
    areaServed: "Worldwide",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t("gridHeading"),
      itemListElement: SERVICES.map((service) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: localize(service.title, typedLocale),
          description: localize(service.description, typedLocale),
        },
      })),
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <SmartLink
        href="/"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backHome")}</span>
      </SmartLink>

      <header className="mt-6 mb-12 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          {siteSettings.isAvailable && (
            <span className="border-emerald-500/35 bg-emerald-500/10 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
              />
              {localize(siteSettings.availabilityStatus, typedLocale)}
            </span>
          )}
        </div>

        <h1 className="font-display text-foreground max-w-3xl text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {t("heading")}
        </h1>
        <p className="text-muted max-w-[65ch] font-sans text-base leading-relaxed">
          {t("subtitle")}
        </p>
      </header>

      <ScopeBuilder locale={typedLocale} showWhatsapp={showWhatsapp} />

      {/* Cross-navigation strip */}
      <div className="border-border-subtle bg-surface/65 mt-16 flex flex-col items-start justify-between gap-4 rounded-2xl border p-6 backdrop-blur-sm sm:flex-row sm:items-center">
        <p className="font-display text-foreground text-base font-bold tracking-[-0.02em]">
          {t("crossNavHeading")}
        </p>
        <div className="flex flex-wrap gap-2.5">
          <SmartLink
            href="/projects"
            data-cursor="pointer"
            className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press group focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full border px-4 py-2 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
          >
            <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("viewCaseStudies")}</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </SmartLink>

          <SmartLink
            href="/blog"
            data-cursor="pointer"
            className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full border px-4 py-2 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("readBlog")}</span>
          </SmartLink>
        </div>
      </div>
    </div>
  );
}
