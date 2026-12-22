"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

let hasHydratedOnce = false;

export default function LocaleTemplate({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion();
  const [animateOnMount] = useState(() => hasHydratedOnce);

  useEffect(() => {
    hasHydratedOnce = true;
  }, []);

  if (reducedMotion || !animateOnMount) {
    return <>{children}</>;
  }

  // Opacity-only route transition avoids creating a transform containing block,
  // keeping position:sticky elements and IntersectionObserver rects 100% accurate.
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
