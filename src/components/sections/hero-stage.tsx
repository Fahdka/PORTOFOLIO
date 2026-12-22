"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, FileText, GripHorizontal } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link } from "@/i18n/navigation";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { DeploymentStatus } from "@/types/portfolio";

export type HeroFeaturedCard = {
  slug: string;
  indexNumber: string;
  shortTitle: string;
  tagline: string;
  year: string;
  deploymentStatus: DeploymentStatus;
  statusLabel: string;
  previewHighlights: string[];
  tiltClass: string;
  tiltBadge: string;
};

type CvStatusPillProps = {
  label: string;
  note: string;
};

export function CvStatusPill({ label, note }: CvStatusPillProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex flex-col items-center">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onBlur={() => setOpen(false)}
        aria-expanded={open}
        data-cursor="pointer"
        className="border-border-strong bg-surface/75 text-muted hover:border-gold-core/50 hover:text-foreground focus-visible:ring-gold-bright inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 font-mono text-xs backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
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
            className="border-border-strong bg-surface/95 text-foreground absolute top-full z-30 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-xl border p-3 text-left text-xs leading-relaxed shadow-xl backdrop-blur-md"
          >
            {note}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const STICKER_PILLS = [
  {
    label: "[ React ]",
    rotateClass: "-rotate-[3deg]",
    className:
      "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  },
  {
    label: "[ TypeScript ]",
    rotateClass: "rotate-[2deg]",
    className:
      "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  {
    label: "[ Node.js ]",
    rotateClass: "-rotate-[2deg]",
    className:
      "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    label: "[ GraphQL ]",
    rotateClass: "rotate-[3deg]",
    className:
      "border-pink-500/35 bg-pink-500/10 text-pink-700 dark:text-pink-300",
  },
  {
    label: "[ PostgreSQL ]",
    rotateClass: "-rotate-[2.5deg]",
    className:
      "border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300",
  },
  {
    label: "[ DevOps · Nginx ]",
    rotateClass: "rotate-[1.5deg]",
    className:
      "border-gold-core/45 bg-gold-core/10 text-gold-text",
  },
  {
    label: "[ Motion ]",
    rotateClass: "-rotate-[1.5deg]",
    className:
      "border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300",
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
  const [dragArmed, setDragArmed] = useState(false);
  const canDrag = !reducedMotion && dragArmed;

  return (
    <div className="mt-12 space-y-10 sm:mt-14">
      {/* Interactive Tech Stack Sticker Pills */}
      <div className="space-y-3">
        <div className="text-muted flex items-center justify-center gap-1.5 font-mono text-[11px]">
          <GripHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{dragHint}</span>
        </div>

        <div
          ref={trayRef}
          onPointerEnter={(event) => {
            if (event.pointerType !== "touch" && !reducedMotion) {
              setDragArmed(true);
            }
          }}
          className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2.5 px-2 py-2 sm:gap-3"
        >
          {STICKER_PILLS.map((pill) => (
            <motion.span
              key={pill.label}
              drag={canDrag}
              dragConstraints={canDrag ? trayRef : undefined}
              dragElastic={0.18}
              dragSnapToOrigin
              initial={false}
              whileHover={
                reducedMotion ? undefined : { scale: 1.07, rotate: 0, y: -2 }
              }
              whileTap={reducedMotion ? undefined : { scale: 0.97 }}
              transition={motionSprings.snappy}
              data-cursor="pointer"
              className={cn(
                "inline-flex items-center rounded-lg border px-3 py-1.5 font-mono text-xs font-medium backdrop-blur-sm select-none",
                !reducedMotion && "cursor-grab active:cursor-grabbing",
                !reducedMotion && pill.rotateClass,
                pill.className
              )}
            >
              {pill.label}
            </motion.span>
          ))}
        </div>
      </div>

      {/* Playful Featured Case Study Stage */}
      <div className="space-y-4">
        <p className="text-muted text-center font-mono text-[11px] tracking-[0.14em] uppercase">
          {featuredLabel}
        </p>

        <div className="mx-auto grid max-w-5xl gap-6 lg:grid-cols-2 lg:items-center lg:gap-10 lg:px-4">
          {cards.map((card) => {
            const dotClass =
              card.deploymentStatus === "live"
                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                : "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]";

            return (
              <Link
                key={card.slug}
                href={`/projects/${card.slug}`}
                data-cursor="case"
                className={cn(
                  "group border-border-strong bg-surface/90 gold-border-shimmer focus-visible:ring-gold-bright relative flex flex-col gap-5 rounded-2xl border p-5 backdrop-blur-md transition-transform duration-300 ease-out focus-visible:ring-2 focus-visible:outline-none sm:p-6 lg:hover:-translate-y-1 lg:hover:rotate-0 lg:focus-visible:rotate-0",
                  !reducedMotion && card.tiltClass
                )}
                style={{ boxShadow: "var(--shadow-pill)" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-gold-text font-mono text-xs font-medium tracking-wider">
                      {card.indexNumber} {"//"} {card.shortTitle}
                    </span>
                    <p className="text-muted line-clamp-2 text-xs leading-relaxed sm:text-sm">
                      {card.tagline}
                    </p>
                  </div>

                  <span className="border-border-subtle bg-canvas/70 text-muted hidden shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] lg:inline-flex">
                    {card.tiltBadge}
                  </span>
                </div>

                {/* Mini Wireframe / Spec Frame */}
                <div className="border-border-subtle bg-canvas/85 bg-architectural-grid rounded-xl border p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="h-2 w-2 rounded-full bg-rose-400/65" />
                      <span className="h-2 w-2 rounded-full bg-amber-400/65" />
                      <span className="h-2 w-2 rounded-full bg-emerald-400/65" />
                    </span>
                    <span className="text-muted font-mono text-[10px]">
                      {card.year}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {card.previewHighlights.map((highlight) => (
                      <span
                        key={highlight}
                        className="border-border-subtle bg-surface/90 text-foreground rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Row */}
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted inline-flex items-center gap-1.5 font-mono text-[10px]">
                    <span
                      aria-hidden="true"
                      className={cn("h-1.5 w-1.5 rounded-full", dotClass)}
                    />
                    {card.statusLabel}
                  </span>

                  <ArrowUpRight
                    className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
