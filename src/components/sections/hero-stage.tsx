"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, FileText } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Link } from "@/i18n/navigation";
import { motionSprings } from "@/lib/motion";
import { useSmartNavigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { DeploymentStatus } from "@/types/portfolio";

export type HeroFeaturedCard = {
  slug: string;
  title: string;
  tagline: string;
  year: string;
  deploymentStatus: DeploymentStatus;
  statusLabel: string;
  previewHighlights: string[];
};

type CvStatusPillProps = {
  label: string;
  note: string;
};

export function CvStatusPill({ label, note }: CvStatusPillProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative flex w-full flex-col items-center sm:inline-flex sm:w-auto">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        data-cursor="pointer"
        className="border-border-strong bg-surface/75 text-muted hover:border-gold-core/50 hover:text-foreground focus-visible:ring-gold-bright tactile-press inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 font-sans text-xs font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none sm:h-11 sm:w-auto"
      >
        <FileText className="text-gold-text h-3.5 w-3.5" aria-hidden="true" />
        <span>{label}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={motionSprings.snappy}
            className="border-border-strong bg-surface/95 text-foreground absolute top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border p-3.5 text-left font-sans text-xs leading-relaxed shadow-xl backdrop-blur-md"
          >
            {note}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const STACK_PILLS = [
  {
    label: "React",
    className:
      "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    label: "TypeScript",
    className:
      "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    label: "Node.js",
    className:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    label: "GraphQL",
    className:
      "border-pink-500/30 bg-pink-500/10 text-pink-700 dark:text-pink-300",
  },
  {
    label: "PostgreSQL",
    className:
      "border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  {
    label: "DevOps & Nginx",
    className: "border-gold-core/40 bg-gold-core/10 text-gold-text",
  },
  {
    label: "Motion",
    className:
      "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
] as const;

type HeroStageProps = {
  cards: HeroFeaturedCard[];
  dragHint: string;
  featuredLabel: string;
};

export function HeroStage({
  cards,
  dragHint,
  featuredLabel,
}: HeroStageProps) {
  const trayRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { handleLinkClick } = useSmartNavigation();
  const [dragArmed, setDragArmed] = useState(false);
  const canDrag = !reducedMotion && dragArmed;

  return (
    <div className="mt-12 space-y-12 sm:mt-14">
      {/* Clean Tech Stack Pills */}
      <div className="space-y-2.5">
        <div
          ref={trayRef}
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch" && !reducedMotion) {
              setDragArmed(true);
            }
          }}
          className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 px-1 py-1 sm:gap-2.5"
        >
          {STACK_PILLS.map((pill) => (
            <motion.span
              key={pill.label}
              drag={canDrag}
              dragConstraints={canDrag ? trayRef : undefined}
              dragElastic={0.18}
              dragSnapToOrigin
              initial={false}
              whileHover={reducedMotion ? undefined : { scale: 1.07, y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              transition={motionSprings.snappy}
              data-cursor="pointer"
              className={cn(
                "inline-flex items-center rounded-full border px-3 py-1.5 font-sans text-xs font-medium shadow-xs backdrop-blur-sm transition-shadow select-none hover:shadow-md",
                !reducedMotion && "cursor-grab active:cursor-grabbing",
                pill.className
              )}
            >
              {pill.label}
            </motion.span>
          ))}
        </div>

        <p className="text-muted hidden text-center font-sans text-[11px] sm:block">
          {dragHint}
        </p>
      </div>

      {/* Featured Case Study Preview Cards (No tilt badges, no traffic-light dots, no truncation) */}
      <div className="space-y-4">
        <p className="text-muted text-center font-sans text-xs font-semibold tracking-wide">
          {featuredLabel}
        </p>

        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2 md:gap-6">
          {cards.map((card) => {
            const dotClass =
              card.deploymentStatus === "live"
                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                : "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]";

            return (
              <SpotlightCard
                key={card.slug}
                className="group border-border-strong bg-surface/90 h-full rounded-2xl border backdrop-blur-md hover:border-gold-core/45"
                style={{ boxShadow: "var(--shadow-pill)" }}
              >
                <Link
                  href={`/projects/${card.slug}`}
                  onClick={handleLinkClick(`/projects/${card.slug}`)}
                  data-cursor="case"
                  className="focus-visible:ring-gold-bright relative z-10 flex h-full flex-col justify-between gap-5 rounded-2xl p-5 outline-none focus-visible:ring-2 focus-visible:outline-none sm:p-6"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-muted inline-flex items-center gap-1.5 font-sans text-xs font-medium">
                        <span
                          aria-hidden="true"
                          className={cn("h-1.5 w-1.5 rounded-full", dotClass)}
                        />
                        <span>{card.statusLabel}</span>
                      </span>
                      <span className="text-muted font-mono text-[11px]">
                        {card.year}
                      </span>
                    </div>

                    <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-[-0.025em] transition-colors sm:text-xl">
                      {card.title}
                    </h3>

                    <p className="text-muted font-sans text-sm leading-relaxed">
                      {card.tagline}
                    </p>
                  </div>

                  {/* Micro-Dot Metric Strip */}
                  <div className="border-border-subtle bg-canvas/85 bg-micro-dot-matrix flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {card.previewHighlights.map((highlight) => (
                        <span
                          key={highlight}
                          className="border-border-subtle bg-surface/95 text-foreground rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap"
                        >
                          {highlight}
                        </span>
                      ))}
                    </div>

                    <ArrowUpRight
                      className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </SpotlightCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
