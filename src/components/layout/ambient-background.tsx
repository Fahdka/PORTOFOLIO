"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const FINE_POINTER_QUERY = "(pointer: fine)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeMedia(onStoreChange: () => void) {
  const finePointer = window.matchMedia(FINE_POINTER_QUERY);
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  finePointer.addEventListener("change", onStoreChange);
  reducedMotion.addEventListener("change", onStoreChange);
  return () => {
    finePointer.removeEventListener("change", onStoreChange);
    reducedMotion.removeEventListener("change", onStoreChange);
  };
}

function getDesktopSpotlightSnapshot() {
  return (
    window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getMobileDriftSnapshot() {
  return (
    !window.matchMedia(FINE_POINTER_QUERY).matches &&
    !window.matchMedia(REDUCED_MOTION_QUERY).matches
  );
}

function getReducedMotionSnapshot() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerFalse() {
  return false;
}

function PointerSpotlight() {
  const orbRef = useRef<HTMLDivElement>(null);
  const blueDotsRef = useRef<HTMLDivElement>(null);
  const goldDotsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let rafId = 0;
    let nextX = -480;
    let nextY = -480;
    let isVisible = false;

    const flush = () => {
      rafId = 0;
      const orb = orbRef.current;
      const blueDots = blueDotsRef.current;
      const goldDots = goldDotsRef.current;

      if (orb) {
        orb.style.transform = `translate3d(${nextX - 410}px, ${nextY - 410}px, 0)`;
        orb.style.opacity = isVisible ? "1" : "0";
      }

      if (blueDots) {
        blueDots.style.setProperty("--spot-x", `${nextX}px`);
        blueDots.style.setProperty("--spot-y", `${nextY}px`);
        blueDots.style.opacity = isVisible ? "1" : "0";
      }

      if (goldDots) {
        goldDots.style.setProperty("--spot-x", `${nextX}px`);
        goldDots.style.setProperty("--spot-y", `${nextY}px`);
        goldDots.style.opacity = isVisible ? "1" : "0";
      }
    };

    const scheduleFlush = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      nextX = event.clientX;
      nextY = event.clientY;
      isVisible = true;
      scheduleFlush();
    };

    const handleHide = () => {
      if (!isVisible) return;
      isVisible = false;
      scheduleFlush();
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    document.documentElement.addEventListener("mouseleave", handleHide);
    window.addEventListener("blur", handleHide);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("mouseleave", handleHide);
      window.removeEventListener("blur", handleHide);
    };
  }, []);

  return (
    <>
      <div
        ref={orbRef}
        className="pointer-events-none fixed top-0 left-0 h-[820px] w-[820px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background: "var(--spotlight-wash)",
          transform: "translate3d(-900px, -900px, 0)",
        }}
      />
      {/* Crisp Sapphire Blue illuminated micro-dots */}
      <div
        ref={blueDotsRef}
        className="bg-micro-dot-matrix-lit-blue absolute inset-0 opacity-0 transition-opacity duration-200"
        style={{
          maskImage:
            "radial-gradient(320px circle at var(--spot-x, -480px) var(--spot-y, -480px), #000 0%, rgba(0,0,0,0.62) 52%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(320px circle at var(--spot-x, -480px) var(--spot-y, -480px), #000 0%, rgba(0,0,0,0.62) 52%, transparent 100%)",
        }}
      />
      {/* Tight Champagne Gold center glint */}
      <div
        ref={goldDotsRef}
        className="bg-micro-dot-matrix-lit-gold absolute inset-0 opacity-0 transition-opacity duration-200"
        style={{
          maskImage:
            "radial-gradient(150px circle at var(--spot-x, -480px) var(--spot-y, -480px), #000 0%, rgba(0,0,0,0.5) 55%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(150px circle at var(--spot-x, -480px) var(--spot-y, -480px), #000 0%, rgba(0,0,0,0.5) 55%, transparent 100%)",
        }}
      />
    </>
  );
}

function AuroraLayer() {
  const reducedMotion = useSyncExternalStore(
    subscribeMedia,
    getReducedMotionSnapshot,
    getServerFalse
  );
  const enableMobileDrift = useSyncExternalStore(
    subscribeMedia,
    getMobileDriftSnapshot,
    getServerFalse
  );
  const primaryRef = useRef<HTMLDivElement>(null);
  const secondaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enableMobileDrift) return;

    let rafId = 0;

    const flush = () => {
      rafId = 0;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      const primaryY = Math.round(progress * 90);
      const primaryX = Math.round(Math.sin(progress * Math.PI) * 18);
      const secondaryY = Math.round(progress * 55);
      const secondaryX = Math.round(Math.sin(progress * Math.PI) * -22);

      if (primaryRef.current) {
        primaryRef.current.style.transform = `translate3d(${primaryX}px, ${primaryY}px, 0)`;
      }
      if (secondaryRef.current) {
        secondaryRef.current.style.transform = `translate3d(${secondaryX}px, ${secondaryY}px, 0)`;
      }
    };

    const scheduleFlush = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(flush);
      }
    };

    window.addEventListener("scroll", scheduleFlush, { passive: true });
    scheduleFlush();

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleFlush);
    };
  }, [enableMobileDrift]);

  return (
    <>
      <div
        ref={primaryRef}
        className="absolute inset-x-0 -top-28 h-[720px] will-change-transform"
      >
        <div
          className={cn(
            "h-full w-full transform-gpu",
            !reducedMotion && !enableMobileDrift && "aurora-breath-a"
          )}
          style={{ background: "var(--aurora-primary)" }}
        />
      </div>
      <div
        ref={secondaryRef}
        className="absolute inset-x-0 -top-16 h-[580px] will-change-transform"
      >
        <div
          className={cn(
            "h-full w-full transform-gpu",
            !reducedMotion && !enableMobileDrift && "aurora-breath-b"
          )}
          style={{ background: "var(--aurora-secondary)" }}
        />
      </div>
    </>
  );
}

export function AmbientBackground() {
  const showSpotlight = useSyncExternalStore(
    subscribeMedia,
    getDesktopSpotlightSnapshot,
    getServerFalse
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Layer 1: Base Vignette Micro-Dot Matrix */}
      <div
        className="bg-micro-dot-matrix absolute inset-0"
        style={{
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 35%, #000 35%, transparent 100%)",
        }}
      />

      {/* Layer 2: Atmospheric Sapphire Blue + Warm Champagne Gold Hero Aurora */}
      <AuroraLayer />

      {/* Layer 3: Dual-Layer Illuminated Micro-Dots + Spotlight (Desktop pointer:fine only) */}
      {showSpotlight && <PointerSpotlight />}
    </div>
  );
}
