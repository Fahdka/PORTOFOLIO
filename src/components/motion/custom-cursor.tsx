"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { motionSprings } from "@/lib/motion";

type CursorVariant = "default" | "pointer" | "case" | "view";

const FINE_POINTER_QUERY = "(pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribePointerEligibility(onStoreChange: () => void) {
  const finePointer = window.matchMedia(FINE_POINTER_QUERY);
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  finePointer.addEventListener("change", onStoreChange);
  reducedMotion.addEventListener("change", onStoreChange);
  return () => {
    finePointer.removeEventListener("change", onStoreChange);
    reducedMotion.removeEventListener("change", onStoreChange);
  };
}

function getPointerEligibilitySnapshot() {
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getPointerEligibilityServerSnapshot() {
  return false;
}

function resolveCursorVariant(target: EventTarget | null): CursorVariant {
  if (!(target instanceof Element)) return "default";

  const customNode = target.closest("[data-cursor]");
  if (customNode) {
    const mode = customNode.getAttribute("data-cursor");
    if (mode === "case" || mode === "view" || mode === "pointer") {
      return mode;
    }
  }

  if (target.closest("a, button, [role='button'], input, textarea, select")) {
    return "pointer";
  }

  return "default";
}

function CustomCursorOverlay() {
  const t = useTranslations("Cursor");
  const [variant, setVariant] = useState<CursorVariant>("default");
  const [visible, setVisible] = useState(false);

  const visibleRef = useRef(false);
  const variantRef = useRef<CursorVariant>("default");

  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);

  const springX = useSpring(pointerX, motionSprings.cursor);
  const springY = useSpring(pointerY, motionSprings.cursor);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);

      if (!visibleRef.current) {
        visibleRef.current = true;
        setVisible(true);
      }
    };

    const handleMouseOver = (event: MouseEvent) => {
      const nextVariant = resolveCursorVariant(event.target);
      if (nextVariant !== variantRef.current) {
        variantRef.current = nextVariant;
        setVariant(nextVariant);
      }
    };

    const handleHide = () => {
      if (visibleRef.current) {
        visibleRef.current = false;
        setVisible(false);
      }
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.addEventListener("mouseover", handleMouseOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", handleHide);
    window.addEventListener("blur", handleHide);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseover", handleMouseOver);
      document.documentElement.removeEventListener("mouseleave", handleHide);
      window.removeEventListener("blur", handleHide);
    };
  }, [pointerX, pointerY]);

  const isPill = variant === "case" || variant === "view";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100] overflow-hidden select-none"
    >
      <motion.div
        className="fixed top-0 left-0 will-change-transform"
        style={{
          x: springX,
          y: springY,
        }}
        animate={{ opacity: visible ? 1 : 0 }}
        transition={{ duration: 0.16 }}
      >
        {/* Default / Pointer dot & ring */}
        <motion.div
          className="absolute top-0 left-0 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border will-change-transform"
          initial={false}
          animate={{
            scale: variant === "pointer" ? 1 : isPill ? 0.3 : 0.7,
            opacity: isPill ? 0 : 1,
            borderColor:
              variant === "pointer"
                ? "var(--gold-core)"
                : "var(--border-strong)",
            backgroundColor:
              variant === "pointer"
                ? "rgba(212, 175, 55, 0.09)"
                : "rgba(59, 130, 246, 0.04)",
          }}
          transition={motionSprings.cursor}
        />

        <motion.div
          className="absolute top-0 left-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform"
          initial={false}
          animate={{
            scale: variant === "pointer" ? 1 : isPill ? 0 : 0.75,
            opacity: isPill ? 0 : 1,
            backgroundColor:
              variant === "pointer"
                ? "var(--gold-bright)"
                : "var(--text-primary)",
          }}
          transition={motionSprings.cursor}
        />

        {/* Contextual Pill ("Explore Case →" / "Preview →") */}
        <AnimatePresence>
          {isPill && (
            <motion.div
              key={variant}
              initial={{ opacity: 0, scale: 0.82 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.86 }}
              transition={motionSprings.snappy}
              className={
                variant === "case"
                  ? "cursor-pill-case absolute top-3.5 left-3.5 inline-flex items-center rounded-full border border-white/25 px-4 py-1.5 font-sans text-xs font-semibold whitespace-nowrap text-white"
                  : "border-gold-core/50 bg-glass gold-glow text-foreground absolute top-3.5 left-3.5 inline-flex items-center rounded-full border px-4 py-1.5 font-sans text-xs font-semibold whitespace-nowrap backdrop-blur-md"
              }
            >
              {variant === "case" ? t("case") : t("view")}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export function CustomCursor() {
  const enabled = useSyncExternalStore(
    subscribePointerEligibility,
    getPointerEligibilitySnapshot,
    getPointerEligibilityServerSnapshot
  );

  if (!enabled) return null;

  return <CustomCursorOverlay />;
}
