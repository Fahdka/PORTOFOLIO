"use client";

import { useState } from "react";
import { Award, Eye } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { CertificateLightbox } from "@/components/certifications/certificate-lightbox";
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
};

export function CertificationsGrid({
  items,
  locale,
  showFilters = false,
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
            className="border-border-subtle bg-surface/80 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border p-1.5 backdrop-blur-sm md:rounded-full"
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
                    "focus-visible:ring-gold-bright relative cursor-pointer rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                    isActive
                      ? "text-gold-ink"
                      : "text-muted hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId={
                        canAnimateLayout ? "cert-category-pill" : undefined
                      }
                      transition={motionSprings.snappy}
                      className="cta-luminous-gold gold-glow absolute inset-0 rounded-full"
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
            <p className="text-muted text-sm">{t("emptyCategory")}</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredItems.map((cert) => (
              <button
                key={cert.id}
                type="button"
                onClick={() => setSelectedCert(cert)}
                data-cursor="view"
                className="group border-border-subtle bg-surface/85 gold-border-shimmer focus-visible:ring-gold-bright flex h-full min-w-0 cursor-pointer flex-col justify-between gap-5 rounded-2xl border p-6 text-left backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="border-gold-core/40 bg-gold-core/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
                      <Award
                        className="text-gold-text h-5 w-5"
                        aria-hidden="true"
                      />
                    </span>

                    <span className="border-border-subtle bg-canvas/70 text-muted rounded-full border px-2.5 py-1 font-mono text-[10px]">
                      {t(`filters.${cert.category}`)}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-tight transition-colors">
                      {localize(cert.title, locale)}
                    </h3>
                    <p className="text-foreground/85 text-xs font-medium">
                      {cert.issuer}
                    </p>
                    <p className="text-muted line-clamp-2 text-xs leading-relaxed">
                      {localize(cert.summary, locale)}
                    </p>
                  </div>
                </div>

                <div className="border-border-subtle flex w-full items-center justify-between border-t pt-4 font-mono text-[11px]">
                  <span className="text-gold-text font-medium">
                    {localize(cert.issueDate, locale)}
                  </span>
                  <span className="text-muted group-hover:text-foreground inline-flex items-center gap-1.5 transition-colors">
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t("openPreview")}</span>
                  </span>
                </div>
              </button>
            ))}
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
