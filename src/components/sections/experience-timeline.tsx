"use client";

import { useState } from "react";
import { Briefcase, GraduationCap, MapPin, Users } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  localize,
  type ExperienceCategory,
  type ExperienceItem,
} from "@/types/portfolio";

type FilterValue = "all" | ExperienceCategory;

const FILTER_OPTIONS: readonly FilterValue[] = [
  "all",
  "work",
  "organization",
  "education",
];

const CATEGORY_META: Record<
  ExperienceCategory,
  { icon: typeof Briefcase; badgeClass: string }
> = {
  work: {
    icon: Briefcase,
    badgeClass: "border-gold-core/40 bg-gold-core/10 text-gold-text",
  },
  organization: {
    icon: Users,
    badgeClass:
      "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  education: {
    icon: GraduationCap,
    badgeClass:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
};

type ExperienceTimelineProps = {
  items: readonly ExperienceItem[];
  locale: AppLocale;
};

export function ExperienceTimeline({
  items,
  locale,
}: ExperienceTimelineProps) {
  const t = useTranslations("Experience");
  const reducedMotion = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const [layoutArmed, setLayoutArmed] = useState(false);
  const armLayout = () => {
    if (!layoutArmed) setLayoutArmed(true);
  };
  const canAnimateLayout = !reducedMotion && layoutArmed;

  const filteredItems =
    activeFilter === "all"
      ? items
      : items.filter((item) => item.category === activeFilter);

  return (
    <div className="space-y-8">
      {/* Shared Layout Filter Tabs */}
      <div
        role="tablist"
        aria-label={t("eyebrow")}
        onPointerEnter={armLayout}
        onFocusCapture={armLayout}
        onPointerDown={armLayout}
        className="border-border-subtle bg-surface/80 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border p-1.5 backdrop-blur-sm sm:rounded-full"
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
                "focus-visible:ring-gold-bright tactile-press relative cursor-pointer rounded-full px-4 py-1.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                isActive ? "text-gold-ink font-semibold" : "text-muted hover:text-foreground"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={canAnimateLayout ? "experience-tab-pill" : undefined}
                  transition={motionSprings.snappy}
                  className="cta-luminous-gold gold-glow absolute inset-0 rounded-full"
                />
              )}
              <span className="relative z-10">{t(`filters.${filter}`)}</span>
            </button>
          );
        })}
      </div>

      {/* Chronological Timeline List */}
      <div className="border-border-strong relative space-y-5 border-l pl-5 sm:pl-7">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredItems.map((item) => {
            const meta = CATEGORY_META[item.category];
            const Icon = meta.icon;

            return (
              <motion.article
                key={item.id}
                layout={canAnimateLayout}
                initial={canAnimateLayout ? { opacity: 0, y: 10 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={motionSprings.smooth}
                className="border-border-subtle bg-surface/85 relative rounded-2xl border p-5 backdrop-blur-sm sm:p-6"
              >
                {/* Timeline Node */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "border-surface absolute top-7 -left-[27px] h-3 w-3 rounded-full border-2 sm:-left-[35px]",
                    item.isCurrent
                      ? "bg-gold-bright shadow-[0_0_10px_rgba(245,208,97,0.75)]"
                      : "bg-muted/70"
                  )}
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-medium",
                          meta.badgeClass
                        )}
                      >
                        <Icon className="h-3 w-3" aria-hidden="true" />
                        {t(`filters.${item.category}`)}
                      </span>

                      {item.isCurrent && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-sans text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-emerald-400"
                          />
                          {t("currentBadge")}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-foreground text-lg font-bold tracking-[-0.025em] sm:text-xl">
                      {localize(item.title, locale)}
                    </h3>

                    <p className="text-foreground/85 font-sans text-sm font-medium">
                      {item.organization}
                    </p>
                  </div>

                  <div className="flex flex-col items-start gap-1 sm:items-end sm:text-right">
                    <span className="text-gold-text font-mono text-xs font-medium whitespace-nowrap">
                      {localize(item.period, locale)}
                    </span>
                    <span className="text-muted inline-flex items-center gap-1 font-sans text-xs">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{item.location}</span>
                    </span>
                  </div>
                </div>

                <ul className="mt-4 space-y-2">
                  {localize(item.highlights, locale).map((highlight) => (
                    <li
                      key={highlight}
                      className="text-muted flex items-start gap-2.5 font-sans text-sm leading-relaxed"
                    >
                      <span
                        aria-hidden="true"
                        className="bg-border-strong mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
