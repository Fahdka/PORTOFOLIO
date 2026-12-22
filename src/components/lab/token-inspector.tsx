"use client";

import { useEffect, useRef, useState } from "react";
import { Accessibility, Layers } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

const TOKEN_SWATCHES = [
  { name: "--bg-canvas", share: "60%", colorVar: "var(--bg-canvas)" },
  { name: "--bg-surface", share: "Surface", colorVar: "var(--bg-surface)" },
  { name: "--blue-mid", share: "30%", colorVar: "var(--blue-mid)" },
  { name: "--gold-core", share: "10%", colorVar: "var(--gold-core)" },
  { name: "--gold-bright", share: "Glow", colorVar: "var(--gold-bright)" },
] as const;

type TokenInspectorProps = {
  reducedMotion: boolean;
  osReducedMotion: boolean;
  onToggleSimulateReducedMotion: () => void;
};

export function TokenInspector({
  reducedMotion,
  osReducedMotion,
  onToggleSimulateReducedMotion,
}: TokenInspectorProps) {
  const t = useTranslations("Lab.tokens");
  const [toggleOn, setToggleOn] = useState(true);
  const [tilt, setTilt] = useState<{
    rx: number;
    ry: number;
    gx: number;
    gy: number;
  }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
  });

  const btnRectRef = useRef<DOMRect | null>(null);
  const tiltRectRef = useRef<DOMRect | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  const btnX = useMotionValue(0);
  const btnY = useMotionValue(0);
  const springBtnX = useSpring(btnX, motionSprings.snappy);
  const springBtnY = useSpring(btnY, motionSprings.snappy);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const clearPendingReset = () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  };

  const resetTilt = () => {
    tiltRectRef.current = null;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
  };

  const applyTilt = (
    clientX: number,
    clientY: number,
    element: HTMLDivElement
  ) => {
    if (reducedMotion) return;
    const rect = tiltRectRef.current ?? element.getBoundingClientRect();
    tiltRectRef.current = rect;
    const nx = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
    setTilt({
      rx: (0.5 - ny) * 14,
      ry: (nx - 0.5) * 16,
      gx: nx * 100,
      gy: ny * 100,
    });
  };

  const handleMagneticEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    btnRectRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handleMagneticMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect =
      btnRectRef.current ?? event.currentTarget.getBoundingClientRect();
    btnRectRef.current = rect;
    btnX.set((event.clientX - (rect.left + rect.width / 2)) * 0.25);
    btnY.set((event.clientY - (rect.top + rect.height / 2)) * 0.25);
  };

  const handleMagneticLeave = () => {
    btnRectRef.current = null;
    btnX.set(0);
    btnY.set(0);
  };

  const handleTiltEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    clearPendingReset();
    tiltRectRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handleTiltDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    clearPendingReset();
    tiltRectRef.current = event.currentTarget.getBoundingClientRect();
    applyTilt(event.clientX, event.clientY, event.currentTarget);
  };

  const handleTiltMove = (event: React.PointerEvent<HTMLDivElement>) => {
    applyTilt(event.clientX, event.clientY, event.currentTarget);
  };

  const handleTiltUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") {
      clearPendingReset();
      resetTimerRef.current = window.setTimeout(() => {
        resetTilt();
      }, 450);
    }
  };

  const handleTiltLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") {
      clearPendingReset();
      resetTilt();
    }
  };

  return (
    <section className="border-border-subtle bg-surface/85 flex h-full flex-col gap-5 rounded-2xl border p-6 backdrop-blur-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <h2 className="font-display text-foreground text-xl font-bold tracking-[-0.025em] sm:text-2xl">
            {t("title")}
          </h2>
          <p className="text-muted font-sans text-sm leading-relaxed">
            {t("description")}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={reducedMotion}
          disabled={osReducedMotion}
          onClick={onToggleSimulateReducedMotion}
          className={cn(
            "focus-visible:ring-gold-bright tactile-press inline-flex min-h-8 cursor-pointer items-center gap-2 rounded-full border px-3 py-1 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75",
            reducedMotion
              ? "border-gold-core bg-gold-core/15 text-gold-text font-semibold"
              : "border-border-subtle bg-canvas/70 text-muted hover:text-foreground"
          )}
        >
          <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{reducedMotion ? t("a11yReduced") : t("a11yFull")}</span>
        </button>
      </div>

      {/* Micro-Interaction Component Trio */}
      <div className="grid gap-4 sm:grid-cols-2">
        {/* 3D Tilt Card (Desktop hover + Mobile touch/tap tilt) */}
        <div className="sm:col-span-2" style={{ perspective: "900px" }}>
          <motion.div
            onPointerEnter={handleTiltEnter}
            onPointerDown={handleTiltDown}
            onPointerMove={handleTiltMove}
            onPointerUp={handleTiltUp}
            onPointerCancel={handleTiltUp}
            onPointerLeave={handleTiltLeave}
            animate={
              reducedMotion
                ? { rotateX: 0, rotateY: 0 }
                : { rotateX: tilt.rx, rotateY: tilt.ry }
            }
            transition={reducedMotion ? { duration: 0 } : motionSprings.smooth}
            className="border-border-strong bg-canvas/85 relative touch-none overflow-hidden rounded-xl border p-5 select-none"
            style={{ transformStyle: "preserve-3d" }}
          >
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-65 transition-opacity"
                style={{
                  background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(245, 208, 97, 0.24), rgba(59, 130, 246, 0.14) 45%, transparent 72%)`,
                }}
              />
            )}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-gold-text inline-flex items-center gap-1.5 font-sans text-xs font-semibold">
                  <Layers
                    className="h-3.5 w-3.5"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span>{t("tiltCardLabel")}</span>
                </span>
                <p className="font-display text-foreground text-base font-bold tracking-[-0.02em]">
                  <span className="hidden can-hover:inline">
                    {t("tiltCardTitleDesktop")}
                  </span>
                  <span className="inline can-hover:hidden">
                    {t("tiltCardTitleTouch")}
                  </span>
                </p>
                <p className="text-muted font-sans text-xs">
                  {t("tiltCardSub")}
                </p>
              </div>
              <span className="border-border-strong bg-surface/90 text-muted shrink-0 rounded-md border px-2 py-1 font-mono text-[10px]">
                {reducedMotion
                  ? "0° / 0°"
                  : `${tilt.rx.toFixed(0)}° / ${tilt.ry.toFixed(0)}°`}
              </span>
            </div>
          </motion.div>
        </div>

        {/* Magnetic Button Preview */}
        <div className="border-border-subtle bg-canvas/65 flex flex-col items-center justify-center gap-3 rounded-xl border p-5">
          <motion.button
            type="button"
            onPointerEnter={handleMagneticEnter}
            onPointerMove={handleMagneticMove}
            onPointerLeave={handleMagneticLeave}
            onPointerUp={handleMagneticLeave}
            onPointerCancel={handleMagneticLeave}
            style={{
              x: reducedMotion ? 0 : springBtnX,
              y: reducedMotion ? 0 : springBtnY,
            }}
            whileTap={reducedMotion ? undefined : { scale: 0.95 }}
            data-cursor="pointer"
            className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-5 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
          >
            {t("magneticCta")}
          </motion.button>
          <span className="text-muted font-sans text-xs">
            {t("magneticLabel")}
          </span>
        </div>

        {/* Tactile Spring Toggle Preview */}
        <div className="border-border-subtle bg-canvas/65 flex flex-col items-center justify-center gap-3 rounded-xl border p-5">
          <button
            type="button"
            role="switch"
            aria-checked={toggleOn}
            onClick={() => setToggleOn((prev) => !prev)}
            data-cursor="pointer"
            className={cn(
              "focus-visible:ring-gold-bright relative inline-flex h-9 w-16 cursor-pointer items-center rounded-full border p-1 transition-colors focus-visible:ring-2 focus-visible:outline-none",
              toggleOn
                ? "border-gold-core bg-gold-core/20"
                : "border-border-strong bg-surface"
            )}
          >
            <motion.span
              animate={{ x: toggleOn ? 28 : 0 }}
              transition={
                reducedMotion ? { duration: 0 } : motionSprings.snappy
              }
              className={cn(
                "h-6 w-6 rounded-full shadow-sm",
                toggleOn ? "cta-luminous-gold gold-glow" : "bg-muted"
              )}
            />
          </button>
          <span className="text-muted font-sans text-xs">
            {t("tactileToggleLabel")}:{" "}
            <strong className="text-foreground">
              {toggleOn ? "ON" : "OFF"}
            </strong>
          </span>
        </div>
      </div>

      {/* Live 60-30-10 Token Swatches */}
      <div className="mt-auto space-y-2.5 pt-2">
        <span className="text-muted block font-sans text-xs font-medium">
          {t("paletteLabel")}
        </span>
        <div className="grid grid-cols-5 gap-2">
          {TOKEN_SWATCHES.map((swatch) => (
            <div key={swatch.name} className="min-w-0 space-y-1.5">
              <div
                className="border-border-strong h-9 w-full rounded-lg border"
                style={{ background: swatch.colorVar }}
                title={`${swatch.name} (${swatch.share})`}
              />
              <div className="text-muted truncate font-mono text-[9px] leading-tight">
                {swatch.share}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
