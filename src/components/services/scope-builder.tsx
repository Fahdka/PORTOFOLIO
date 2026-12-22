"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  Cpu,
  Globe,
  Layers,
  MessageCircle,
  Plus,
  RotateCcw,
  ShoppingBag,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/ui/magnetic";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import {
  PROJECT_STAGES,
  PROJECT_TIMELINES,
  SERVICES,
  findServiceById,
  findStageById,
  findTimelineById,
  type ProjectStageId,
  type ProjectTimelineId,
  type ServiceIconKey,
  type ServiceId,
} from "@/data/services";
import type { AppLocale } from "@/i18n/routing";
import { useSmartNavigation } from "@/lib/navigation";
import { saveScopePrefill } from "@/lib/scope-prefill";
import { cn } from "@/lib/utils";
import { localize } from "@/types/portfolio";

type ScopeBuilderProps = {
  locale: AppLocale;
  showWhatsapp: boolean;
};

const MAX_NOTE_LENGTH = 240;

function renderServiceIcon(icon: ServiceIconKey, className: string) {
  switch (icon) {
    case "globe":
      return <Globe className={className} aria-hidden="true" />;
    case "layers":
      return <Layers className={className} aria-hidden="true" />;
    case "shopping-bag":
      return <ShoppingBag className={className} aria-hidden="true" />;
    case "cpu":
      return <Cpu className={className} aria-hidden="true" />;
  }
}

function cleanBriefNote(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NOTE_LENGTH);
}

export function ScopeBuilder({ locale, showWhatsapp }: ScopeBuilderProps) {
  const t = useTranslations("Services");
  const { navigate } = useSmartNavigation();

  const [selectedIds, setSelectedIds] = useState<ServiceId[]>([]);
  const [stageId, setStageId] = useState<ProjectStageId>("new-mvp");
  const [timelineId, setTimelineId] = useState<ProjectTimelineId>("standard");
  const [notes, setNotes] = useState("");

  const toggleService = (id: ServiceId) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedServices = selectedIds
    .map((id) => findServiceById(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const selectedStage = findStageById(stageId) ?? PROJECT_STAGES[0];
  const selectedTimeline = findTimelineById(timelineId) ?? PROJECT_TIMELINES[1];
  const sanitizedNote = cleanBriefNote(notes);

  const scopeLabels = selectedServices.map((service) =>
    localize(service.title, locale)
  );
  const stageLabel = localize(selectedStage.label, locale);
  const timelineLabel = localize(selectedTimeline.label, locale);

  const subjectCore =
    scopeLabels.length === 0
      ? locale === "id"
        ? "Diskusi Proyek"
        : "Project Inquiry"
      : scopeLabels.length === 1
        ? scopeLabels[0]
        : locale === "id"
          ? `${scopeLabels[0]} + ${scopeLabels.length - 1} layanan`
          : `${scopeLabels[0]} + ${scopeLabels.length - 1} more`;

  const briefSubject = (
    locale === "id"
      ? `[Scope] ${subjectCore} (${stageLabel})`
      : `[Scope] ${subjectCore} (${stageLabel})`
  ).slice(0, 140);

  const briefMessage = [
    locale === "id"
      ? "Halo Fahd, saya ingin mendiskusikan proyek dengan ringkasan berikut:"
      : "Hi Fahd, I would like to discuss a project with the following scope:",
    "",
    `${locale === "id" ? "Layanan" : "Services"}: ${
      scopeLabels.length > 0
        ? scopeLabels.join(", ")
        : t("previewGeneralScope")
    }`,
    `${locale === "id" ? "Tahap" : "Stage"}: ${stageLabel}`,
    `${locale === "id" ? "Target Timeline" : "Target Timeline"}: ${timelineLabel}`,
    sanitizedNote
      ? `${locale === "id" ? "Catatan" : "Notes"}: ${sanitizedNote}`
      : null,
    "",
    locale === "id"
      ? "Mohon kabari ketersediaan jadwal Anda untuk diskusi awal."
      : "Please let me know your availability for an initial discussion.",
  ]
    .filter((line): line is string => line !== null)
    .join("\n")
    .slice(0, 2000);

  const summaryLabel =
    scopeLabels.length > 0 ? scopeLabels.join(" · ") : t("previewGeneralScope");

  const whatsappParams = new URLSearchParams({
    locale,
    context: "services",
    stage: stageId,
    timeline: timelineId,
  });
  if (selectedIds.length > 0) {
    whatsappParams.set("topics", selectedIds.join(","));
  }
  if (sanitizedNote.length > 0) {
    whatsappParams.set("note", sanitizedNote.slice(0, 140));
  }
  const whatsappHref = `/api/contact/whatsapp?${whatsappParams.toString()}`;

  const handleContinueToForm = () => {
    saveScopePrefill({
      subject: briefSubject,
      message: briefMessage,
      summaryLabel,
    });
    navigate("/#contact");
  };

  return (
    <div className="space-y-14">
      {/* 2x2 Service Pillars Grid */}
      <section aria-labelledby="service-pillars-heading" className="space-y-5">
        <div className="flex items-center justify-between gap-4">
          <h2
            id="service-pillars-heading"
            className="font-display text-foreground text-xl font-bold tracking-[-0.025em] sm:text-2xl"
          >
            {t("gridHeading")}
          </h2>
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="text-muted hover:text-foreground focus-visible:ring-gold-bright tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("clearSelection")}</span>
            </button>
          )}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {SERVICES.map((service) => {
            const isSelected = selectedIds.includes(service.id);

            return (
              <SpotlightCard
                key={service.id}
                className={cn(
                  "group h-full min-w-0 rounded-2xl border backdrop-blur-sm transition-colors",
                  isSelected
                    ? "border-gold-core/70 bg-gold-core/[0.06] ring-gold-core/25 ring-1"
                    : "border-border-subtle bg-surface/90 hover:border-gold-core/45"
                )}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleService(service.id)}
                  data-cursor="pointer"
                  className="focus-visible:ring-gold-bright relative z-10 flex h-full w-full cursor-pointer flex-col justify-between gap-5 rounded-2xl p-6 text-left outline-none focus-visible:ring-2 focus-visible:outline-none"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={cn(
                          "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors",
                          isSelected
                            ? "border-gold-core/60 bg-gold-core/15 text-gold-text"
                            : "border-border-strong bg-canvas/80 text-foreground group-hover:border-gold-core/45 group-hover:text-gold-text"
                        )}
                      >
                        {renderServiceIcon(service.icon, "h-5 w-5")}
                      </span>

                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-sans text-[11px] font-semibold transition-colors",
                          isSelected
                            ? "border-gold-core/55 bg-gold-core/15 text-gold-text"
                            : "border-border-subtle bg-canvas/70 text-muted group-hover:border-border-strong group-hover:text-foreground"
                        )}
                      >
                        {isSelected ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>{t("selectedService")}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="h-3 w-3" aria-hidden="true" />
                            <span>{t("selectService")}</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-[-0.025em] transition-colors sm:text-xl">
                        {localize(service.title, locale)}
                      </h3>
                      <p className="text-muted font-sans text-sm leading-relaxed">
                        {localize(service.description, locale)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {localize(service.deliverables, locale).map((item) => (
                        <span
                          key={item}
                          className={cn(
                            "rounded-md border px-2 py-0.5 font-sans text-[11px] font-medium transition-colors",
                            isSelected
                              ? "border-gold-core/35 bg-canvas/80 text-foreground"
                              : "border-border-subtle bg-canvas/60 text-muted"
                          )}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="border-border-subtle text-muted w-full border-t pt-3 font-sans text-xs">
                    {localize(service.proofNote, locale)}
                  </p>
                </button>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      {/* Interactive Scope Builder + Sticky Live Brief Preview */}
      <section
        id="scope-builder"
        aria-labelledby="scope-builder-heading"
        className="scroll-mt-24 space-y-6"
      >
        <div className="space-y-2">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("builderEyebrow")}
          </span>
          <h2
            id="scope-builder-heading"
            className="font-display text-foreground text-2xl font-extrabold tracking-[-0.025em] sm:text-3xl"
          >
            {t("builderHeading")}
          </h2>
          <p className="text-muted max-w-[62ch] font-sans text-sm leading-relaxed sm:text-base">
            {t("builderSubtitle")}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          {/* Left: Builder Controls */}
          <div className="border-border-subtle bg-surface/90 space-y-6 rounded-2xl border p-6 backdrop-blur-sm sm:p-8 lg:col-span-7">
            {/* Synced Services Multi-Select */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-foreground font-sans text-xs font-semibold">
                  {t("servicesLabel")}
                </span>
                <span className="text-muted font-mono text-[11px]">
                  {selectedIds.length}/{SERVICES.length}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SERVICES.map((service) => {
                  const isSelected = selectedIds.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => toggleService(service.id)}
                      data-cursor="pointer"
                      className={cn(
                        "tactile-press focus-visible:ring-gold-bright inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        isSelected
                          ? "border-gold-core/65 bg-gold-core/15 text-gold-text font-semibold"
                          : "border-border-strong bg-canvas/75 text-muted hover:border-gold-core/40 hover:text-foreground"
                      )}
                    >
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      )}
                      <span>{localize(service.title, locale)}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Project Stage Radio Group */}
            <div className="border-border-subtle space-y-3 border-t pt-6">
              <span
                id="scope-stage-label"
                className="text-foreground block font-sans text-xs font-semibold"
              >
                {t("stageLabel")}
              </span>
              <div
                role="radiogroup"
                aria-labelledby="scope-stage-label"
                className="flex flex-wrap gap-2"
              >
                {PROJECT_STAGES.map((stage) => {
                  const isSelected = stageId === stage.id;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setStageId(stage.id)}
                      data-cursor="pointer"
                      className={cn(
                        "tactile-press focus-visible:ring-gold-bright inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-3.5 py-2 font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        isSelected
                          ? "cta-luminous-gold gold-glow border-transparent font-semibold"
                          : "border-border-strong bg-canvas/75 text-muted hover:border-gold-core/40 hover:text-foreground"
                      )}
                    >
                      {localize(stage.label, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Target Timeline Radio Group */}
            <div className="border-border-subtle space-y-3 border-t pt-6">
              <span
                id="scope-timeline-label"
                className="text-foreground block font-sans text-xs font-semibold"
              >
                {t("timelineLabel")}
              </span>
              <div
                role="radiogroup"
                aria-labelledby="scope-timeline-label"
                className="flex flex-wrap gap-2"
              >
                {PROJECT_TIMELINES.map((timeline) => {
                  const isSelected = timelineId === timeline.id;
                  return (
                    <button
                      key={timeline.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setTimelineId(timeline.id)}
                      data-cursor="pointer"
                      className={cn(
                        "tactile-press focus-visible:ring-gold-bright inline-flex min-h-[40px] cursor-pointer items-center rounded-full border px-3.5 py-2 font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                        isSelected
                          ? "border-gold-core/65 bg-gold-core/15 text-gold-text font-semibold"
                          : "border-border-strong bg-canvas/75 text-muted hover:border-gold-core/40 hover:text-foreground"
                      )}
                    >
                      {localize(timeline.label, locale)}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Short Note */}
            <div className="border-border-subtle space-y-2 border-t pt-6">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="scope-notes"
                  className="text-foreground font-sans text-xs font-semibold"
                >
                  {t("notesLabel")}
                </label>
                <span className="text-muted font-mono text-[11px]">
                  {notes.length}/{MAX_NOTE_LENGTH}
                </span>
              </div>
              <textarea
                id="scope-notes"
                rows={2}
                maxLength={MAX_NOTE_LENGTH}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t("notesPlaceholder")}
                className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full resize-none rounded-xl border px-3.5 py-2.5 font-sans text-sm leading-relaxed transition-colors focus-visible:ring-2 focus-visible:outline-none"
              />
            </div>
          </div>

          {/* Right: Sticky Live Brief Preview */}
          <div className="border-border-strong bg-surface/95 space-y-5 rounded-2xl border p-6 backdrop-blur-md lg:sticky lg:top-24 lg:col-span-5">
            <div className="space-y-1">
              <h3 className="font-display text-foreground text-lg font-bold tracking-[-0.02em]">
                {t("previewHeading")}
              </h3>
              {selectedIds.length === 0 && (
                <p className="text-muted font-sans text-xs leading-relaxed">
                  {t("previewEmptyHint")}
                </p>
              )}
            </div>

            <div className="border-border-subtle bg-canvas/85 bg-micro-dot-matrix space-y-3 rounded-xl border p-4">
              <div className="space-y-0.5">
                <p className="text-muted font-sans text-[11px] font-medium">
                  {t("previewSubjectLabel")}
                </p>
                <p className="text-foreground font-sans text-sm font-semibold">
                  {briefSubject}
                </p>
              </div>

              <dl className="border-border-subtle grid gap-2.5 border-t pt-3 text-xs">
                <div>
                  <dt className="text-muted font-sans text-[11px]">
                    {t("previewScopeLabel")}
                  </dt>
                  <dd className="text-foreground mt-0.5 font-sans font-medium">
                    {scopeLabels.length > 0
                      ? scopeLabels.join(", ")
                      : t("previewGeneralScope")}
                  </dd>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-muted font-sans text-[11px]">
                      {t("previewStageLabel")}
                    </dt>
                    <dd className="text-foreground mt-0.5 font-sans font-medium">
                      {stageLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted font-sans text-[11px]">
                      {t("previewTimelineLabel")}
                    </dt>
                    <dd className="text-foreground mt-0.5 font-sans font-medium">
                      {timelineLabel}
                    </dd>
                  </div>
                </div>

                {sanitizedNote && (
                  <div className="border-border-subtle border-t pt-2.5">
                    <dt className="text-muted font-sans text-[11px]">
                      {t("previewNoteLabel")}
                    </dt>
                    <dd className="text-foreground/90 mt-0.5 font-sans leading-relaxed break-words">
                      {sanitizedNote}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="space-y-2.5">
              <Magnetic className="w-full">
                <button
                  type="button"
                  onClick={handleContinueToForm}
                  data-cursor="pointer"
                  className="cta-luminous-gold gold-glow tactile-press group focus-visible:ring-gold-bright inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-5 font-sans text-sm font-semibold hover:scale-[1.01] focus-visible:ring-2 focus-visible:outline-none"
                >
                  <span className="relative z-10">{t("ctaForm")}</span>
                  <ArrowRight
                    className="relative z-10 h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              </Magnetic>

              {showWhatsapp && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pointer"
                  className="border-border-strong bg-canvas/80 text-foreground hover:border-emerald-500/50 hover:bg-emerald-500/10 hover:text-emerald-700 dark:hover:text-emerald-300 focus-visible:ring-gold-bright tactile-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border px-5 font-sans text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t("ctaWhatsapp")}</span>
                </a>
              )}
            </div>

            <p className="text-muted text-center font-sans text-[11px] leading-relaxed">
              {t("ctaHint")}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
