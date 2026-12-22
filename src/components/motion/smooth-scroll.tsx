"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "@/i18n/navigation";
import {
  consumePendingScrollTarget,
  scrollToAnchor,
} from "@/lib/navigation";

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
        duration: 1.05,
        smoothWheel: true,
        autoRaf: true,
      }}
    />
  );
}

function SmoothScrollRouteSync() {
  const pathname = usePathname();
  const lenis = useLenis();
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    const isInitialMount = prevPathRef.current === null;
    const pathChanged = !isInitialMount && prevPathRef.current !== pathname;
    prevPathRef.current = pathname;

    let rafId = 0;
    let attempts = 0;
    let cancelled = false;

    const scrollToTarget = (targetId: string) => {
      if (cancelled) return;
      if (scrollToAnchor(targetId, lenis)) {
        return;
      }
      if (attempts < 15) {
        attempts += 1;
        rafId = window.requestAnimationFrame(() => scrollToTarget(targetId));
      }
    };

    if (isInitialMount) {
      const initialHash = window.location.hash.replace(/^#/, "");
      if (initialHash) {
        rafId = window.requestAnimationFrame(() => scrollToTarget(initialHash));
      }
      return () => {
        cancelled = true;
        if (rafId) window.cancelAnimationFrame(rafId);
      };
    }

    if (!pathChanged) return;

    lenis?.start();
    lenis?.resize();

    const pending = consumePendingScrollTarget();
    const hashId =
      pending && pending !== "top"
        ? pending
        : window.location.hash.replace(/^#/, "");

    if (hashId) {
      rafId = window.requestAnimationFrame(() => scrollToTarget(hashId));
    } else if (pending === "top" || !window.location.hash) {
      if (lenis) {
        lenis.scrollTo(0, { immediate: true, force: true });
      } else {
        window.scrollTo(0, 0);
      }
    }

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathname, lenis]);

  useEffect(() => {
    const handleHashChange = () => {
      const targetId = window.location.hash.replace(/^#/, "");
      if (targetId) {
        scrollToAnchor(targetId, lenis);
      }
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, [lenis]);

  return null;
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
      <SmoothScrollRouteSync />
      {children}
    </>
  );
}
