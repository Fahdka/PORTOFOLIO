"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";

export function ScrollProgressBar() {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 32,
    restDelta: 0.001,
  });

  if (reducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left will-change-transform"
      style={{
        scaleX: smoothProgress,
        background:
          "linear-gradient(90deg, #2563eb 0%, #3b82f6 52%, #d4af37 84%, #f5d061 100%)",
      }}
    />
  );
}
