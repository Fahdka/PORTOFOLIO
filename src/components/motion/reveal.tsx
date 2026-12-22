"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;
const REVEAL_DURATION = 0.48;
const FAILSAFE_DELAY_MS = 900;
const VIEWPORT_BUFFER_PX = 40;

function useReliableReveal(
  wrapperRef: RefObject<HTMLDivElement | null>,
  reducedMotion: boolean
): boolean {
  const isInView = useInView(wrapperRef, { once: true, amount: "some" });
  const [fallbackVisible, setFallbackVisible] = useState(false);

  useEffect(() => {
    if (reducedMotion || isInView || fallbackVisible) return;

    let rafId = 0;
    let failSafeTimer: number | null = null;

    const clearFailSafeTimer = () => {
      if (failSafeTimer !== null) {
        window.clearTimeout(failSafeTimer);
        failSafeTimer = null;
      }
    };

    const isInOrAboveViewport = (): boolean => {
      const element = wrapperRef.current;
      if (!element) return false;
      const rect = element.getBoundingClientRect();
      return rect.top < window.innerHeight + VIEWPORT_BUFFER_PX;
    };

    const evaluateVisibility = () => {
      rafId = 0;
      if (isInOrAboveViewport()) {
        setFallbackVisible(true);
        clearFailSafeTimer();
      }
    };

    const scheduleCheck = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(evaluateVisibility);
      }
    };

    const armFailSafeTimer = () => {
      clearFailSafeTimer();
      failSafeTimer = window.setTimeout(() => {
        failSafeTimer = null;
        if (isInOrAboveViewport()) {
          setFallbackVisible(true);
        }
      }, FAILSAFE_DELAY_MS);
    };

    // Initial bounding-box check on mount (handles above-the-fold and hash deep-links)
    scheduleCheck();
    armFailSafeTimer();

    const handleViewportChange = () => {
      scheduleCheck();
      armFailSafeTimer();
    };

    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("hashchange", handleViewportChange);
    window.addEventListener("resize", scheduleCheck, { passive: true });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      clearFailSafeTimer();
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("hashchange", handleViewportChange);
      window.removeEventListener("resize", scheduleCheck);
    };
  }, [wrapperRef, reducedMotion, isInView, fallbackVisible]);

  return reducedMotion || isInView || fallbackVisible;
}

type SectionRevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function SectionReveal({
  children,
  className,
  delay = 0,
}: SectionRevealProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const shouldShow = useReliableReveal(wrapperRef, reducedMotion);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{
          duration: REVEAL_DURATION,
          ease: REVEAL_EASE,
          delay,
        }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}

type StaggerItemProps = {
  children: ReactNode;
  index?: number;
  className?: string;
};

export function StaggerItem({
  children,
  index = 0,
  className,
}: StaggerItemProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const shouldShow = useReliableReveal(wrapperRef, reducedMotion);

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={wrapperRef} className={cn("min-w-0", className)}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{
          duration: REVEAL_DURATION,
          ease: REVEAL_EASE,
          delay: index * 0.06,
        }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

type EditorialHeadingProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function EditorialHeading({
  children,
  className,
  delay = 0,
}: EditorialHeadingProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = Boolean(useReducedMotion());
  const shouldShow = useReliableReveal(wrapperRef, reducedMotion);

  if (reducedMotion) {
    return <h2 className={cn("pb-1", className)}>{children}</h2>;
  }

  return (
    <div ref={wrapperRef}>
      <motion.h2
        className={cn("pb-1 will-change-transform", className)}
        initial={{ opacity: 0, y: 20 }}
        animate={shouldShow ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{
          duration: REVEAL_DURATION,
          ease: REVEAL_EASE,
          delay,
        }}
      >
        {children}
      </motion.h2>
    </div>
  );
}

/** Backwards-compatible alias for EditorialHeading */
export const MaskedHeading = EditorialHeading;
