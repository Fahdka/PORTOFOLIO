"use client";

import { useEffect } from "react";
import Image from "next/image";
import { useLenis } from "lenis/react";
import { Award, ExternalLink, ShieldCheck, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { motionSprings } from "@/lib/motion";
import { localize, type CertificationItem } from "@/types/portfolio";

type CertificateLightboxProps = {
  certification: CertificationItem | null;
  locale: AppLocale;
  onClose: () => void;
};

export function CertificateLightbox({
  certification,
  locale,
  onClose,
}: CertificateLightboxProps) {
  const t = useTranslations("Certifications.lightbox");
  const reducedMotion = useReducedMotion();
  const lenis = useLenis();

  useEffect(() => {
    if (!certification) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start();
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [certification, lenis, onClose]);

  return (
    <AnimatePresence>
      {certification && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="certificate-lightbox-title"
          data-lenis-prevent
          initial={reducedMotion ? undefined : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-black/70 p-4 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            data-lenis-prevent
            initial={
              reducedMotion ? undefined : { opacity: 0, scale: 0.95, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, scale: 0.96, y: 8 }}
            transition={motionSprings.smooth}
            onClick={(event) => event.stopPropagation()}
            className="border-border-strong bg-surface relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-y-auto overscroll-contain rounded-3xl border shadow-2xl"
          >
            {/* Modal Header */}
            <div className="border-border-subtle flex items-start justify-between gap-4 border-b p-5 sm:p-6">
              <div className="space-y-1.5">
                <span className="border-gold-core/40 bg-gold-core/10 text-gold-text inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium">
                  <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                  {t("verifiedBadge")}
                </span>
                <h2
                  id="certificate-lightbox-title"
                  className="font-display text-foreground text-xl font-bold tracking-[-0.025em] sm:text-2xl"
                >
                  {localize(certification.title, locale)}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label={t("close")}
                className="border-border-subtle bg-canvas text-foreground hover:border-gold-core/50 tactile-press focus-visible:ring-gold-bright flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Preview Frame */}
            <div className="p-5 sm:p-6">
              {certification.certificateImage ? (
                <div
                  onContextMenu={(event) => event.preventDefault()}
                  className="border-border-subtle bg-canvas relative aspect-[4/3] w-full overflow-hidden rounded-2xl border select-none"
                >
                  <Image
                    src={certification.certificateImage}
                    alt={localize(certification.title, locale)}
                    fill
                    draggable={false}
                    onContextMenu={(event) => event.preventDefault()}
                    className="pointer-events-none object-contain select-none"
                    sizes="(max-width: 768px) 100vw, 640px"
                  />
                  {/* Subtle diagonal verification watermark scoped strictly to lightbox preview */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden opacity-[0.14] select-none dark:opacity-[0.12]"
                  >
                    <div className="grid -rotate-24 grid-cols-2 gap-x-10 gap-y-12 text-center whitespace-nowrap">
                      {Array.from({ length: 8 }).map((_, index) => (
                        <span
                          key={index}
                          className="text-foreground font-mono text-[11px] font-medium tracking-[0.18em] uppercase sm:text-xs"
                        >
                          fahdka.my.id · Verification Preview
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border-gold-core/40 bg-canvas bg-micro-dot-matrix flex min-h-[220px] flex-col items-center justify-center gap-4 rounded-2xl border p-8 text-center">
                  <div className="border-gold-core/50 bg-surface gold-glow flex h-14 w-14 items-center justify-center rounded-2xl border">
                    <Award
                      className="text-gold-text h-7 w-7"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-display text-foreground text-lg font-bold tracking-[-0.02em]">
                      {localize(certification.title, locale)}
                    </p>
                    <p className="text-gold-text font-sans text-xs font-medium">
                      {certification.issuer}
                    </p>
                  </div>
                  <p className="text-muted max-w-md font-sans text-xs leading-relaxed">
                    {t("placeholderNote")}
                  </p>
                </div>
              )}

              <p className="text-foreground/90 mt-5 font-sans text-sm leading-relaxed">
                {localize(certification.summary, locale)}
              </p>

              {/* Metadata Grid */}
              <dl className="border-border-subtle bg-canvas/70 mt-5 grid gap-4 rounded-2xl border p-4 sm:grid-cols-2">
                <div>
                  <dt className="text-muted font-sans text-[11px] font-medium">
                    {t("issuer")}
                  </dt>
                  <dd className="text-foreground mt-1 font-sans text-sm font-medium">
                    {certification.issuer}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted font-sans text-[11px] font-medium">
                    {t("issued")}
                  </dt>
                  <dd className="text-foreground font-display mt-1 text-sm font-semibold tabular-nums tracking-tight">
                    {localize(certification.issueDate, locale)}
                  </dd>
                </div>
                {certification.credentialId && (
                  <div className="sm:col-span-2">
                    <dt className="text-muted font-sans text-[11px] font-medium">
                      {t("credentialId")}
                    </dt>
                    <dd className="text-gold-text mt-1 font-mono text-xs">
                      {certification.credentialId}
                    </dd>
                  </div>
                )}
              </dl>

              {certification.credentialUrl && (
                <div className="mt-5 flex justify-end">
                  <a
                    href={certification.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-10 items-center gap-2 rounded-full px-5 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span>{t("verifyCredential")}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
