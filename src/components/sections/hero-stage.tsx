"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

const STACK_PILLS = [
  {
    label: "React",
    tone: "sapphire",
  },
  {
    label: "TypeScript",
    tone: "sapphire",
  },
  {
    label: "Node.js",
    tone: "sapphire",
  },
  {
    label: "GraphQL",
    tone: "gold",
  },
  {
    label: "PostgreSQL",
    tone: "gold",
  },
  {
    label: "DevOps & Nginx",
    tone: "gold",
  },
  {
    label: "Motion",
    tone: "sapphire",
  },
] as const;

const PILL_TONE_CLASSES = {
  sapphire:
    "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  gold: "border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-300",
} as const;

type DraggableStackPillProps = {
  label: string;
  tone: "sapphire" | "gold";
  constraintsRef: React.RefObject<HTMLElement | null>;
  resetEpoch: number;
  reducedMotion: boolean;
};

function DraggableStackPill({
  label,
  tone,
  constraintsRef,
  resetEpoch,
  reducedMotion,
}: DraggableStackPillProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (resetEpoch === 0) return;
    x.set(0);
    y.set(0);
  }, [resetEpoch, x, y]);

  return (
    <motion.span
      drag={!reducedMotion}
      dragConstraints={constraintsRef}
      dragSnapToOrigin={false}
      dragElastic={0.14}
      dragMomentum={true}
      style={{ x, y }}
      initial={false}
      whileHover={reducedMotion ? undefined : { scale: 1.05, y: -1 }}
      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      whileDrag={reducedMotion ? undefined : { scale: 1.06, zIndex: 30 }}
      transition={motionSprings.snappy}
      data-cursor="pointer"
      className={cn(
        "relative z-10 inline-flex items-center rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium shadow-xs backdrop-blur-sm transition-shadow select-none hover:shadow-md",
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
};

export function HeroStage({
  children,
  dragHintDesktop,
  dragHintMobile,
}: HeroStageProps) {
  const playgroundRef = useRef<HTMLElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const [resetEpoch, setResetEpoch] = useState(0);

  const { scrollYProgress } = useScroll({
    target: playgroundRef,
    offset: ["start start", "end start"],
  });
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, 56]);

  useEffect(() => {
    const target = playgroundRef.current;
    if (!target || typeof IntersectionObserver === "undefined") return;

    let wasVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting && wasVisible) {
          wasVisible = false;
          setResetEpoch((prev) => prev + 1);
        } else if (entry.isIntersecting) {
          wasVisible = true;
        }
      },
      { threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={playgroundRef}
      className="relative mx-auto max-w-6xl overflow-x-clip px-4 pt-28 pb-10 sm:px-6 sm:pt-32 sm:pb-14"
    >
      {/* Subtle scroll-parallax ambient wash behind hero (never delays h1 LCP) */}
      <motion.div
        aria-hidden="true"
        style={reducedMotion ? undefined : { y: parallaxY }}
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full overflow-hidden will-change-transform"
      >
        <div
          className="absolute inset-x-0 -top-12 mx-auto h-[340px] max-w-4xl rounded-full opacity-70 blur-3xl sm:h-[420px]"
          style={{
            background:
              "radial-gradient(ellipse 60% 55% at 38% 40%, rgba(59,130,246,0.22), transparent 72%), radial-gradient(ellipse 46% 45% at 68% 48%, rgba(212,175,55,0.16), transparent 74%)",
          }}
        />
      </motion.div>

      {/* Main Hero Copy & Single CTA */}
      {children}

      {/* Free-Drag Stack Pills Playground */}
      <div className="mt-10 space-y-3 sm:mt-12">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-center gap-2 px-1 py-1 sm:gap-2.5">
          {STACK_PILLS.map((pill) => (
            <DraggableStackPill
              key={pill.label}
              label={pill.label}
              tone={pill.tone}
              constraintsRef={playgroundRef}
              resetEpoch={resetEpoch}
              reducedMotion={reducedMotion}
            />
          ))}
        </div>

        <p className="text-muted text-center font-sans text-[11px]">
          <span className="hidden can-hover:inline">{dragHintDesktop}</span>
          <span className="inline can-hover:hidden">{dragHintMobile}</span>
        </p>
      </div>
    </section>
  );
}
