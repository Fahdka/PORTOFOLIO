"use client";

import { useRef, type ReactNode } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { motionSprings } from "@/lib/motion";

type MagneticProps = {
  children: ReactNode;
  strength?: number;
  maxPull?: number;
  className?: string;
};

export function Magnetic({
  children,
  strength = 0.22,
  maxPull = 7,
  className,
}: MagneticProps) {
  const reducedMotion = useReducedMotion();
  const rectRef = useRef<DOMRect | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, motionSprings.snappy);
  const springY = useSpring(rawY, motionSprings.snappy);

  const clamp = (value: number) => Math.max(-maxPull, Math.min(maxPull, value));

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    rectRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const rect =
      rectRef.current ?? event.currentTarget.getBoundingClientRect();
    rectRef.current = rect;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    rawX.set(clamp(dx * strength));
    rawY.set(clamp(dy * strength));
  };

  const handleReset = () => {
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handleReset}
      onPointerUp={handleReset}
      onPointerCancel={handleReset}
      style={{
        x: reducedMotion ? 0 : springX,
        y: reducedMotion ? 0 : springY,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
