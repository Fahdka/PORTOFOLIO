"use client";

import { useState } from "react";
import { Award, Eye } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { CertificateLightbox } from "@/components/certifications/certificate-lightbox";
import { HorizontalMotionRail } from "@/components/motion/horizontal-motion-rail";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { AppLocale } from "@/i18n/routing";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  localize,
  type CertificationCategory,
  type CertificationItem,
} from "@/types/portfolio";

type CertFilter = "all" | CertificationCategory;

const FILTER_OPTIONS: readonly CertFilter[] = [
  "all",
  "web_engineering",
  "ai_ml",
  "cloud_devops",
  "language_general",
];

type CertificationsGridProps = {
  items: readonly CertificationItem[];
  locale: AppLocale;
  showFilters?: boolean;
  layout?: "grid" | "rail";
  railDirection?: "left" | "right";
};

export function CertificationsGrid({
  items,
  locale,
  showFilters = false,
  layout = "grid",
  railDirection = "right",
}: CertificationsGridProps) {
  const t = useTranslations("Certifications");
  const reducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<CertFilter>("all");
  const [layoutArmed, setLayoutArmed] = useState(false);
  const armLayout = () => {
    if (!layoutArmed) setLayoutArmed(true);
  };
  const canAnimateLayout = !reducedMotion && layoutArmed;
  const [selectedCert, setSelectedCert] = useState<CertificationItem | null>(
    null
  );

  const filteredItems =
    activeFilter === "all"
      ? items
      : items.filter((cert) => cert.category === activeFilter);

  const renderCard = (cert: CertificationItem) => (
    <SpotlightCard
      key={cert.id}
      tilt={false}
      className="group border-border-subtle bg-surface/85 hover:border-gold-core/45 h-full min-w-0 rounded-2xl border backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={() => setSelectedCert(cert)}
        data-cursor="view"
        className="focus-visible:ring-gold-bright relative z-10 flex h-full w-full cursor-pointer flex-col justify-between gap-5 rounded-2xl p-6 text-left outline-none focus-visible:ring-2 focus-visible:outline-none"
      >
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-3">
            <span className="border-gold-core/40 bg-gold-core/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
              <Award
                className="text-gold-text h-5 w-5"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>

            <span className="border-border-subtle bg-canvas/70 text-muted rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium">
              {t(`filters.${cert.category}`)}
            </span>
          </div>

          <div className="space-y-1.5">
            <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-[-0.025em] transition-colors">
              {localize(cert.title, locale)}
            </h3>
            <p className="text-foreground/85 font-sans text-xs font-medium">
              {cert.issuer}
            </p>
            <p className="text-muted font-sans text-xs leading-relaxed">
              {localize(cert.summary, locale)}
            </p>
          </div>
        </div>

        <div className="border-border-subtle flex w-full items-center justify-between border-t pt-4">
          <span className="text-gold-text font-display text-xs font-semibold tabular-nums tracking-tight">
            {localize(cert.issueDate, locale)}
          </span>
          <span className="text-muted group-hover:text-foreground inline-flex items-center gap-1.5 font-sans text-xs font-medium transition-colors">
            <Eye className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("openPreview")}</span>
          </span>
        </div>
      </button>
    </SpotlightCard>
  );

  return (
    <>
      <div className="space-y-8">
        {showFilters && (
          <div
            role="tablist"
            aria-label={t("eyebrow")}
            onPointerEnter={armLayout}
            onFocusCapture={armLayout}
            onPointerDown={armLayout}
            className="border-border-subtle bg-surface/85 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border p-1.5 backdrop-blur-sm md:rounded-full"
          >
            {FILTER_OPTIONS.map((filter) => {
              const isActive = activeFilter === filter;

              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  data-cursor="pointer"
                  className={cn(
                    "focus-visible:ring-gold-bright tactile-press relative cursor-pointer rounded-full px-3.5 py-1.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? canAnimateLayout
                        ? "text-gold-ink font-semibold"
                        : "bg-gold-core text-gold-ink font-semibold shadow-sm"
                      : "text-muted hover:text-ink hover:bg-surface-elevated/70"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={
                        canAnimateLayout ? "cert-category-pill" : undefined
                      }
                      transition={motionSprings.snappy}
                      className="bg-gold-core gold-glow pointer-events-none absolute inset-0 rounded-full shadow-sm"
                    />
                  )}
                  <span className="relative z-10">
                    {t(`filters.${filter}`)}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {filteredItems.length === 0 ? (
          <div className="border-border-subtle bg-surface/65 rounded-2xl border border-dashed p-10 text-center">
            <p className="text-muted font-sans text-sm">{t("emptyCategory")}</p>
          </div>
        ) : layout === "rail" ? (
          <HorizontalMotionRail
            direction={railDirection}
            ariaLabel={t("eyebrow")}
            prevLabel={t("railPrev")}
            nextLabel={t("railNext")}
            hintDesktop={t("railHintDesktop")}
            hintMobile={t("railHintMobile")}
          >
            {filteredItems.map((cert) => (
              <div
                key={cert.id}
                className="w-[84vw] max-w-[330px] shrink-0 snap-start sm:w-[370px] sm:max-w-none lg:w-[410px]"
              >
                {renderCard(cert)}
              </div>
            ))}
          </HorizontalMotionRail>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredItems.map((cert) => renderCard(cert))}
          </div>
        )}
      </div>

      <CertificateLightbox
        certification={selectedCert}
        locale={locale}
        onClose={() => setSelectedCert(null)}
      />
    </>
  );
}
