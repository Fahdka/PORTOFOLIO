import type { Transition } from "motion/react";

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 420,
  damping: 30,
  mass: 0.8,
};

export const SPRING_SMOOTH: Transition = {
  type: "spring",
  stiffness: 220,
  damping: 28,
  mass: 1,
};

export const SPRING_CURSOR: Transition = {
  type: "spring",
  stiffness: 500,
  damping: 38,
  mass: 0.4,
};

export const motionSprings = {
  snappy: SPRING_SNAPPY,
  smooth: SPRING_SMOOTH,
  cursor: SPRING_CURSOR,
} as const;
