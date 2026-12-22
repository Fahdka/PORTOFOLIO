import { ArrowDown, Layers } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import { localize, type ProjectArchitecturePreview } from "@/types/portfolio";

type ArchitecturePreviewProps = {
  preview: ProjectArchitecturePreview;
  locale: AppLocale;
  note: string;
};

export function ArchitecturePreview({
  preview,
  locale,
  note,
}: ArchitecturePreviewProps) {
  return (
    <figure className="border-border-strong bg-surface/90 overflow-hidden rounded-2xl border backdrop-blur-sm">
      {/* Clean Blueprint Header */}
      <div className="border-border-subtle bg-canvas/80 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
        <span className="text-gold-text inline-flex items-center gap-2 font-sans text-xs font-semibold">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{localize(preview.eyebrow, locale)}</span>
        </span>

        <span className="text-muted font-display text-[11px] font-medium tabular-nums tracking-tight">
          {localize(preview.footerMeta, locale)}
        </span>
      </div>

      {/* Schematic Layers */}
      <div className="bg-micro-dot-matrix p-5 sm:p-8">
        <div className="mx-auto max-w-3xl space-y-3">
          <p className="font-display text-foreground mb-5 text-center text-lg font-bold tracking-[-0.02em] sm:text-xl">
            {localize(preview.title, locale)}
          </p>

          {preview.layers.map((layer, idx) => (
            <div key={layer.id} className="space-y-3">
              <div className="border-border-strong bg-surface/95 flex flex-col gap-1.5 rounded-xl border px-4 py-3.5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5">
                <span className="text-gold-text shrink-0 font-sans text-[11px] font-semibold tracking-wide">
                  {layer.label}
                </span>
                <span className="text-foreground/90 font-sans text-xs sm:text-right sm:text-sm">
                  {localize(layer.detail, locale)}
                </span>
              </div>

              {idx < preview.layers.length - 1 && (
                <div
                  aria-hidden="true"
                  className="text-muted/70 flex justify-center"
                >
                  <ArrowDown className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <figcaption className="border-border-subtle bg-canvas/70 text-muted border-t px-4 py-2.5 text-center font-sans text-xs sm:px-6">
        {note}
      </figcaption>
    </figure>
  );
}
