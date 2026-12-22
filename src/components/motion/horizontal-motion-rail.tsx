"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useCanHover } from "@/lib/use-pointer-capability";
import { cn } from "@/lib/utils";

type HorizontalMotionRailProps = {
  children: ReactNode;
  direction?: "left" | "right";
  prevLabel: string;
  nextLabel: string;
  hintDesktop: string;
  hintMobile: string;
  ariaLabel?: string;
  className?: string;
  trackClassName?: string;
};

const GLIDE_DISTANCE_PX = 55;
const MOUSE_DRIFT_PX = 18;
const DRAG_THRESHOLD_PX = 6;

export function HorizontalMotionRail({
  children,
  direction = "left",
  prevLabel,
  nextLabel,
  hintDesktop,
  hintMobile,
  ariaLabel,
  className,
  trackClassName,
}: HorizontalMotionRailProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef({
    active: false,
    moved: false,
    startX: 0,
    startScrollLeft: 0,
  });
  const suppressClickRef = useRef(false);
  const rafScrollRef = useRef(0);

  const reducedMotion = Boolean(useReducedMotion());
  const canHover = useCanHover();
  const [isDragging, setIsDragging] = useState(false);
  const [scrollBounds, setScrollBounds] = useState({
    canPrev: false,
    canNext: true,
    hasOverflow: true,
  });

  // 1. Scroll-synced horizontal glide (non-blocking, zero pinning)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const glideRange =
    direction === "left"
      ? [GLIDE_DISTANCE_PX, 0, -GLIDE_DISTANCE_PX]
      : [-GLIDE_DISTANCE_PX, 0, GLIDE_DISTANCE_PX];
  const rawGlideX = useTransform(scrollYProgress, [0, 0.5, 1], glideRange);
  const smoothGlideX = useSpring(rawGlideX, {
    stiffness: 180,
    damping: 30,
    mass: 0.5,
  });

  // 2. Mouse-linked micro-drift (desktop pointer: fine only)
  const rawMouseX = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, {
    stiffness: 140,
    damping: 26,
    mass: 0.4,
  });

  // Combine both GPU transforms with zero React re-renders
  const combinedX = useTransform(
    [smoothGlideX, smoothMouseX],
    ([glide, mouse]: number[]) => glide + mouse
  );

  const syncScrollMetrics = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    const hasOverflow = maxScroll > 4;
    const progress = hasOverflow
      ? Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll))
      : 1;

    if (progressBarRef.current) {
      progressBarRef.current.style.transform = `scaleX(${Math.max(0.18, progress).toFixed(4)})`;
    }

    const canPrev = scroller.scrollLeft > 4;
    const canNext = scroller.scrollLeft < maxScroll - 4;
    setScrollBounds((prev) =>
      prev.canPrev === canPrev &&
      prev.canNext === canNext &&
      prev.hasOverflow === hasOverflow
        ? prev
        : { canPrev, canNext, hasOverflow }
    );
  }, []);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const scheduleSync = () => {
      if (rafScrollRef.current !== 0) return;
      rafScrollRef.current = window.requestAnimationFrame(() => {
        rafScrollRef.current = 0;
        syncScrollMetrics();
      });
    };

    scheduleSync();
    scroller.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleSync)
        : null;
    resizeObserver?.observe(scroller);

    return () => {
      if (rafScrollRef.current !== 0) {
        window.cancelAnimationFrame(rafScrollRef.current);
      }
      scroller.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      resizeObserver?.disconnect();
    };
  }, [syncScrollMetrics]);

  // Desktop mouse drift handler
  const handleContainerPointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!canHover || reducedMotion || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const normalized =
      ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    rawMouseX.set(normalized * -MOUSE_DRIFT_PX);
  };

  const handleContainerPointerLeave = () => {
    rawMouseX.set(0);
  };

  // Free horizontal pointer drag on desktop
  const handleDragPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!canHover || event.pointerType === "touch" || event.button !== 0) {
      return;
    }
    const scroller = scrollerRef.current;
    if (!scroller) return;

    dragStateRef.current = {
      active: true,
      moved: false,
      startX: event.clientX,
      startScrollLeft: scroller.scrollLeft,
    };
    suppressClickRef.current = false;
  };

  const handleDragPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state.active) return;

    const scroller = scrollerRef.current;
    if (!scroller) return;

    const dx = event.clientX - state.startX;
    if (!state.moved && Math.abs(dx) > DRAG_THRESHOLD_PX) {
      state.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
    }

    if (state.moved) {
      event.preventDefault();
      scroller.scrollLeft = state.startScrollLeft - dx;
    }
  };

  const endDrag = () => {
    const state = dragStateRef.current;
    if (!state.active) return;

    const didMove = state.moved;
    state.active = false;
    state.moved = false;
    if (didMove) {
      setIsDragging(false);
      // Reset click suppression on next macrotask after browser click dispatch
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const handleArrowScroll = (dir: -1 | 1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const distance = Math.max(280, Math.round(scroller.clientWidth * 0.68));
    scroller.scrollBy({
      left: dir * distance,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  };

  const applyMotionGlide = canHover && !reducedMotion;

  return (
    <div
      ref={sectionRef}
      onPointerMove={handleContainerPointerMove}
      onPointerLeave={handleContainerPointerLeave}
      className={cn("space-y-4", className)}
    >
      {/* Free-drag / swipe horizontal scroll viewport (never hijacks vertical scroll) */}
      <div
        ref={scrollerRef}
        role="region"
        aria-label={ariaLabel}
        data-lenis-prevent-horizontal
        onPointerDown={handleDragPointerDown}
        onPointerMove={handleDragPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={endDrag}
        onClickCapture={handleClickCapture}
        className={cn(
          "no-scrollbar -mx-4 overflow-x-auto px-4 pt-2 pb-4 sm:-mx-6 sm:px-6",
          isDragging
            ? "cursor-grabbing select-none"
            : "snap-x snap-mandatory can-hover:cursor-grab"
        )}
      >
        <motion.div
          style={applyMotionGlide ? { x: combinedX } : undefined}
          className={cn(
            "flex w-max items-stretch gap-4 will-change-transform sm:gap-5 lg:gap-6",
            trackClassName
          )}
        >
          {children}
        </motion.div>
      </div>

      {/* Bottom Controls: Platform-Aware Hint + Thin Progress Bar + Desktop Arrows */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-muted inline-flex items-center gap-1.5 font-sans text-xs">
          <MoveHorizontal
            className="text-gold-text h-3.5 w-3.5 shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="hidden can-hover:inline">{hintDesktop}</span>
          <span className="inline can-hover:hidden">{hintMobile}</span>
        </p>

        <div className="flex items-center gap-3">
          {/* GPU Progress Track */}
          <div
            aria-hidden="true"
            className="bg-border-subtle relative h-1 w-24 overflow-hidden rounded-full sm:w-32"
          >
            <div
              ref={progressBarRef}
              className="from-blue-mid via-blue-end to-gold-bright h-full w-full origin-left rounded-full bg-gradient-to-r transition-transform duration-150 will-change-transform"
              style={{ transform: "scaleX(0.25)" }}
            />
          </div>

          {/* Desktop Arrow Controls */}
          {scrollBounds.hasOverflow && (
            <div className="hidden items-center gap-1.5 can-hover:inline-flex">
              <button
                type="button"
                onClick={() => handleArrowScroll(-1)}
                disabled={!scrollBounds.canPrev}
                aria-label={prevLabel}
                data-cursor="pointer"
                className="border-border-strong bg-surface/90 text-foreground hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleArrowScroll(1)}
                disabled={!scrollBounds.canNext}
                aria-label={nextLabel}
                data-cursor="pointer"
                className="border-border-strong bg-surface/90 text-foreground hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-sm outline-none focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
