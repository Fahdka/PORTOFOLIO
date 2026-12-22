"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { ReactLenis } from "lenis/react";

const FINE_POINTER_QUERY = "(pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeSmoothScrollEligibility(onStoreChange: () => void) {
  const finePointer = window.matchMedia(FINE_POINTER_QUERY);
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  finePointer.addEventListener("change", onStoreChange);
  reducedMotion.addEventListener("change", onStoreChange);
  return () => {
    finePointer.removeEventListener("change", onStoreChange);
    reducedMotion.removeEventListener("change", onStoreChange);
  };
}

function getSmoothScrollSnapshot() {
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getSmoothScrollServerSnapshot() {
  return false;
}

function DesktopLenis() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(() => setReady(true), {
        timeout: 600,
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = window.setTimeout(() => setReady(true), 150);
    return () => window.clearTimeout(timeoutId);
  }, []);

  if (!ready) return null;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.1,
        duration: 1.1,
        smoothWheel: true,
        autoRaf: true,
      }}
    />
  );
}

type SmoothScrollProps = {
  children: ReactNode;
};

export function SmoothScroll({ children }: SmoothScrollProps) {
  const eligible = useSyncExternalStore(
    subscribeSmoothScrollEligibility,
    getSmoothScrollSnapshot,
    getSmoothScrollServerSnapshot
  );

  return (
    <>
      {eligible && <DesktopLenis />}
      {children}
    </>
  );
}
