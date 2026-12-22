"use client";

import type { ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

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
      initial={{ opacity: 0, y: 28, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -36px 0px" }}
      transition={{
        duration: 0.55,
        ease: REVEAL_EASE,
        delay,
      }}
      className={className}
    >
      {children}
    </motion.div>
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
  const reducedMotion = useReducedMotion();

  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 28, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -24px 0px" }}
      transition={{
        duration: 0.55,
        ease: REVEAL_EASE,
        delay: index * 0.075,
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
    <h2 className={`overflow-hidden pb-1 ${className ?? ""}`}>
      <motion.span
        className="block will-change-transform"
        initial={{ y: "105%" }}
        whileInView={{ y: "0%" }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.55,
          ease: REVEAL_EASE,
          delay,
        }}
      >
        {children}
      </motion.span>
    </h2>
  );
}
