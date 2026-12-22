"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
  type PanInfo,
} from "motion/react";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

type StackPillTone =
  | "neutral"
  | "sapphire"
  | "cyan"
  | "emerald"
  | "indigo"
  | "rose"
  | "teal"
  | "coral"
  | "gold";

const STACK_PILLS: ReadonlyArray<{ label: string; tone: StackPillTone }> = [
  { label: "Next.js", tone: "neutral" },
  { label: "TypeScript", tone: "sapphire" },
  { label: "React", tone: "cyan" },
  { label: "Node.js", tone: "emerald" },
  { label: "PostgreSQL", tone: "indigo" },
  { label: "GraphQL", tone: "rose" },
  { label: "Supabase", tone: "teal" },
  { label: "Sanity", tone: "coral" },
  { label: "Linux VPS / Docker", tone: "gold" },
];

const PILL_TONE_CLASSES: Record<StackPillTone, string> = {
  neutral:
    "border-slate-400/35 bg-slate-900/[0.06] text-slate-800 hover:border-slate-500/55 hover:shadow-[0_10px_24px_-6px_rgba(15,23,42,0.22)] dark:border-slate-300/25 dark:bg-slate-200/10 dark:text-slate-100 dark:hover:border-slate-200/55 dark:hover:shadow-[0_10px_24px_-6px_rgba(226,232,240,0.28)]",
  sapphire:
    "border-blue-600/30 bg-blue-600/10 text-blue-800 hover:border-blue-600/60 hover:shadow-[0_10px_24px_-6px_rgba(37,99,235,0.34)] dark:border-blue-400/30 dark:bg-blue-500/14 dark:text-blue-200 dark:hover:border-blue-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(59,130,246,0.45)]",
  cyan:
    "border-sky-600/30 bg-sky-600/10 text-sky-800 hover:border-sky-600/60 hover:shadow-[0_10px_24px_-6px_rgba(2,132,199,0.32)] dark:border-sky-400/30 dark:bg-sky-500/14 dark:text-sky-200 dark:hover:border-sky-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(56,189,248,0.42)]",
  emerald:
    "border-emerald-600/30 bg-emerald-600/10 text-emerald-800 hover:border-emerald-600/60 hover:shadow-[0_10px_24px_-6px_rgba(5,150,105,0.32)] dark:border-emerald-400/30 dark:bg-emerald-500/14 dark:text-emerald-200 dark:hover:border-emerald-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(52,211,153,0.4)]",
  indigo:
    "border-indigo-600/30 bg-indigo-600/10 text-indigo-800 hover:border-indigo-600/60 hover:shadow-[0_10px_24px_-6px_rgba(79,70,229,0.32)] dark:border-indigo-400/30 dark:bg-indigo-500/14 dark:text-indigo-200 dark:hover:border-indigo-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(129,140,248,0.42)]",
  rose:
    "border-rose-600/30 bg-rose-600/10 text-rose-800 hover:border-rose-600/60 hover:shadow-[0_10px_24px_-6px_rgba(225,29,72,0.3)] dark:border-rose-400/30 dark:bg-rose-500/14 dark:text-rose-200 dark:hover:border-rose-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(251,113,133,0.4)]",
  teal:
    "border-teal-600/30 bg-teal-600/10 text-teal-800 hover:border-teal-600/60 hover:shadow-[0_10px_24px_-6px_rgba(13,148,136,0.32)] dark:border-teal-400/30 dark:bg-teal-500/14 dark:text-teal-200 dark:hover:border-teal-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(45,212,191,0.4)]",
  coral:
    "border-orange-600/30 bg-orange-600/10 text-orange-800 hover:border-orange-600/60 hover:shadow-[0_10px_24px_-6px_rgba(234,88,12,0.3)] dark:border-orange-400/30 dark:bg-orange-500/14 dark:text-orange-200 dark:hover:border-orange-400/65 dark:hover:shadow-[0_10px_26px_-6px_rgba(251,146,60,0.4)]",
  gold:
    "border-amber-600/35 bg-amber-500/12 text-amber-900 hover:border-amber-600/65 hover:shadow-[0_10px_24px_-6px_rgba(212,166,74,0.38)] dark:border-[#D4A64A]/40 dark:bg-[#D4A64A]/14 dark:text-amber-200 dark:hover:border-[#F5D061]/70 dark:hover:shadow-[0_10px_26px_-6px_rgba(212,166,74,0.48)]",
};

const PILL_DRAG_SHADOW: Record<StackPillTone, string> = {
  neutral: "0 14px 32px -6px rgba(148, 163, 184, 0.34)",
  sapphire: "0 14px 32px -6px rgba(59, 130, 246, 0.45)",
  cyan: "0 14px 32px -6px rgba(56, 189, 248, 0.42)",
  emerald: "0 14px 32px -6px rgba(52, 211, 153, 0.4)",
  indigo: "0 14px 32px -6px rgba(129, 140, 248, 0.42)",
  rose: "0 14px 32px -6px rgba(251, 113, 133, 0.4)",
  teal: "0 14px 32px -6px rgba(45, 212, 191, 0.4)",
  coral: "0 14px 32px -6px rgba(251, 146, 60, 0.4)",
  gold: "0 14px 32px -6px rgba(212, 166, 74, 0.48)",
};

const DRAG_TRANSITION = {
  bounceStiffness: 260,
  bounceDamping: 22,
  power: 0.25,
} as const;

type DraggableStackPillProps = {
  label: string;
  tone: StackPillTone;
  constraintsRef: React.RefObject<HTMLElement | null>;
  zIndex: number;
  reducedMotion: boolean;
  onBringToFront: (label: string) => void;
  onMoved: () => void;
};

function DraggableStackPill({
  label,
  tone,
  constraintsRef,
  zIndex,
  reducedMotion,
  onBringToFront,
  onMoved,
}: DraggableStackPillProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    const movedDistance = Math.hypot(info.offset.x, info.offset.y);
    const currentOffset = Math.hypot(x.get(), y.get());
    if (movedDistance > 4 || currentOffset > 4) {
      onMoved();
    }
  };

  return (
    <motion.span
      drag={!reducedMotion}
      dragConstraints={constraintsRef}
      dragSnapToOrigin={false}
      dragElastic={0.12}
      dragMomentum={true}
      dragTransition={DRAG_TRANSITION}
      style={{ x, y, zIndex }}
      initial={false}
      // Keep whileHover/whileTap free of x/y so desktop hover never snaps a dragged pill back to origin
      whileHover={reducedMotion ? undefined : { scale: 1.06 }}
      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      whileDrag={
        reducedMotion
          ? undefined
          : {
              scale: 1.08,
              boxShadow: PILL_DRAG_SHADOW[tone],
            }
      }
      transition={motionSprings.snappy}
      onPointerDown={() => onBringToFront(label)}
      onDragStart={() => onBringToFront(label)}
      onDragEnd={handleDragEnd}
      data-cursor="pointer"
      className={cn(
        "relative inline-flex items-center rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium shadow-xs backdrop-blur-sm transition-[border-color,box-shadow,background-color] duration-200 select-none",
        !reducedMotion && "cursor-grab touch-none active:cursor-grabbing",
        PILL_TONE_CLASSES[tone]
      )}
    >
      {label}
    </motion.span>
  );
}

type HeroStageProps = {
  children: ReactNode;
  dragHintDesktop: string;
  dragHintMobile: string;
  resetLayoutLabel: string;
};

export function HeroStage({
  children,
  dragHintDesktop,
  dragHintMobile,
  resetLayoutLabel,
}: HeroStageProps) {
  const playgroundBoundsRef = useRef<HTMLElement>(null);
  const topOrderRef = useRef(10);
  const hasMovedRef = useRef(false);
  const reducedMotion = Boolean(useReducedMotion());

  const [resetCounter, setResetCounter] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const [zOrderMap, setZOrderMap] = useState<Record<string, number>>({});

  const { scrollYProgress } = useScroll({
    target: playgroundBoundsRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  const handleBringToFront = useCallback((label: string) => {
    topOrderRef.current += 1;
    const nextOrder = topOrderRef.current;
    setZOrderMap((prev) =>
      prev[label] === nextOrder ? prev : { ...prev, [label]: nextOrder }
    );
  }, []);

  const handlePillMoved = useCallback(() => {
    if (!hasMovedRef.current) {
      hasMovedRef.current = true;
      setHasMoved(true);
    }
  }, []);

  const handleResetLayout = useCallback(() => {
    hasMovedRef.current = false;
    topOrderRef.current = 10;
    setHasMoved(false);
    setZOrderMap({});
    setResetCounter((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const target = playgroundBoundsRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    let wasVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting && wasVisible) {
          wasVisible = false;
          if (hasMovedRef.current) {
            handleResetLayout();
          }
        } else if (entry.isIntersecting) {
          wasVisible = true;
        }
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [handleResetLayout]);

  return (
    <section
      ref={playgroundBoundsRef}
      className="relative isolate mx-auto max-w-6xl overflow-x-clip px-4 pt-24 pb-8 sm:px-6 sm:pt-28 sm:pb-10 lg:pt-32 lg:pb-12"
    >
      {/* Subtle scroll-parallax ambient wash behind hero (never delays h1 LCP) */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: parallaxY }}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full overflow-hidden will-change-transform"
      >
        <div
          className="absolute inset-x-0 -top-12 mx-auto h-[340px] max-w-4xl rounded-full opacity-75 blur-3xl sm:h-[420px]"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 38% 40%, rgba(59,130,246,0.26), transparent 72%), radial-gradient(ellipse 46% 45% at 68% 48%, rgba(212,166,74,0.18), transparent 74%)",
          }}
        />
      </motion.div>

      {/* Main Hero Copy & Single CTA */}
      <div className="relative z-0">{children}</div>

      {/* True Free-Drag Stack Pills Playground (generous open stage inside Hero bounds) */}
      <div className="mt-8 flex min-h-[150px] flex-col items-center justify-center gap-4 py-3 sm:mt-10 sm:min-h-[180px] sm:py-5">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 px-1 py-1 sm:gap-2.5">
          {STACK_PILLS.map((pill) => (
            <DraggableStackPill
              key={`${pill.label}-${resetCounter}`}
              label={pill.label}
              tone={pill.tone}
              constraintsRef={playgroundBoundsRef}
              zIndex={zOrderMap[pill.label] ?? 10}
              reducedMotion={reducedMotion}
              onBringToFront={handleBringToFront}
              onMoved={handlePillMoved}
            />
          ))}
        </div>

        <div className="flex min-h-[26px] flex-wrap items-center justify-center gap-2.5">
          <p className="text-muted text-center font-sans text-[11px]">
            <span className="hidden can-hover:inline">{dragHintDesktop}</span>
            <span className="inline can-hover:hidden">{dragHintMobile}</span>
          </p>

          <AnimatePresence>
            {hasMoved && !reducedMotion && (
              <motion.button
                type="button"
                onClick={handleResetLayout}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                data-cursor="pointer"
                className="border-border-strong bg-surface/85 text-foreground hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <RotateCcw
                  className="h-3 w-3 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>{resetLayoutLabel}</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
