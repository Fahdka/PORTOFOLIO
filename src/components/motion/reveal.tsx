"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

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
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1, margin: "0px 0px -30px 0px" }}
      transition={{
        duration: 0.38,
        ease: [0.22, 1, 0.36, 1],
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

type MaskedHeadingProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function MaskedHeading({
  children,
  className,
  delay = 0,
}: MaskedHeadingProps) {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <h2 className={className}>{children}</h2>;
  }

  return (
    <h2 className={`overflow-hidden ${className ?? ""}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: "105%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.42,
          ease: [0.22, 1, 0.36, 1],
          delay,
        }}
      >
        {children}
      </motion.span>
    </h2>
  );
}
