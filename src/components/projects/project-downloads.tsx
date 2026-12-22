"use client";

import { useState } from "react";
import {
  Archive,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Monitor,
  Smartphone,
} from "lucide-react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { sanitizeHttpUrl } from "@/lib/media-embed";
import {
  localize,
  type ProjectDownloadItem,
  type ProjectDownloadKind,
} from "@/types/portfolio";

type ProjectDownloadsProps = {
  downloads?: readonly ProjectDownloadItem[];
  locale: AppLocale;
};

const KIND_ICON: Record<ProjectDownloadKind, typeof Download> = {
  apk: Smartphone,
  desktop: Monitor,
  web: Globe,
  archive: Archive,
  document: FileText,
};

export function ProjectDownloads({ downloads, locale }: ProjectDownloadsProps) {
  const t = useTranslations("CaseStudy");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const safeItems = (downloads ?? [])
    .map((item) => {
      const safeUrl = sanitizeHttpUrl(item.url);
      if (!safeUrl) return null;
      return { ...item, url: safeUrl };
    })
    .filter((item): item is ProjectDownloadItem => item !== null);

  if (safeItems.length === 0) {
    return null;
  }

  const handleCopySha = async (id: string, sha256: string) => {
    try {
      await navigator.clipboard.writeText(sha256);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section className="mt-14 space-y-5" aria-labelledby="downloads-heading">
      <h2
        id="downloads-heading"
        className="text-gold-text font-sans text-xs font-semibold tracking-wider uppercase"
      >
        {t("downloadsHeading")}
      </h2>

      <div className="grid gap-4 md:grid-cols-2">
        {safeItems.map((item) => {
          const Icon = KIND_ICON[item.kind];
          const isWeb = item.kind === "web";
          const isCopied = copiedId === item.id;

          return (
            <div
              key={item.id}
              className="border-border-subtle bg-surface/85 flex flex-col justify-between gap-4 rounded-2xl border p-5 backdrop-blur-sm"
            >
              <div className="flex items-start gap-3.5">
                <span className="border-gold-core/40 bg-gold-core/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
                  <Icon
                    className="text-gold-text h-5 w-5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>

                <div className="min-w-0 space-y-1.5">
                  <h3 className="font-display text-foreground text-base font-bold tracking-[-0.02em]">
                    {localize(item.label, locale)}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="border-border-subtle bg-canvas/80 text-muted rounded-md border px-2 py-0.5 font-sans text-[11px] font-medium">
                      {t(`downloadKinds.${item.kind}`)}
                    </span>
                    {item.platform && (
                      <span className="border-blue-500/20 bg-blue-500/10 rounded-md border px-2 py-0.5 font-sans text-[11px] font-medium text-blue-700 dark:text-blue-300">
                        {item.platform}
                      </span>
                    )}
                    {item.version && (
                      <span className="border-amber-500/20 bg-amber-500/10 font-display rounded-md border px-2 py-0.5 text-[11px] font-semibold text-amber-800 tabular-nums tracking-tight dark:text-amber-300">
                        {item.version}
                      </span>
                    )}
                    {item.fileSize && (
                      <span className="text-muted font-display text-[11px] font-medium tabular-nums tracking-tight">
                        {item.fileSize}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="border-border-subtle flex flex-wrap items-center justify-between gap-2.5 border-t pt-3.5">
                {item.sha256 ? (
                  <button
                    type="button"
                    onClick={() => {
                      void handleCopySha(item.id, item.sha256!);
                    }}
                    className="border-border-subtle bg-canvas/75 text-muted hover:text-foreground focus-visible:ring-gold-bright tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] focus-visible:ring-2 focus-visible:outline-none"
                    title={item.sha256}
                  >
                    {isCopied ? (
                      <Check
                        className="h-3 w-3 text-emerald-500"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy
                        className="h-3 w-3"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <span>{isCopied ? t("copiedSha") : t("copySha")}</span>
                  </button>
                ) : (
                  <span />
                )}

                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pointer"
                  className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-9 items-center gap-2 rounded-full px-4 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
                >
                  {isWeb ? (
                    <ExternalLink
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  ) : (
                    <Download
                      className="h-3.5 w-3.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {isWeb ? t("openLinkAction") : t("downloadAction")}
                  </span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
