"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTheme } from "@wrksz/themes/client";
import { Radio } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type SpectrumMode = "dual" | "blue" | "gold";
type GridDensity = "compact" | "balanced" | "airy";

type Ripple = {
  x: number;
  y: number;
  startedAt: number;
};

const DENSITY_STEP: Record<GridDensity, number> = {
  compact: 22,
  balanced: 30,
  airy: 44,
};

const RIPPLE_DURATION_MS = 1350;
const RIPPLE_MAX_RADIUS = 360;

type SpotlightShaderCanvasProps = {
  reducedMotion: boolean;
};

export function SpotlightShaderCanvas({
  reducedMotion,
}: SpotlightShaderCanvasProps) {
  const t = useTranslations("Lab.shader");
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 0.5,
    y: 0.5,
    active: false,
  });
  const ripplesRef = useRef<Ripple[]>([]);
  const staticPulseRef = useRef<{ x: number; y: number } | null>(null);
  const isVisibleRef = useRef<boolean>(true);
  const rafIdRef = useRef<number>(0);
  const drawFrameRef = useRef<(now: number) => void>(() => {});
  const sizeRef = useRef<{ width: number; height: number }>({
    width: 600,
    height: 290,
  });

  const [spectrum, setSpectrum] = useState<SpectrumMode>("dual");
  const [density, setDensity] = useState<GridDensity>("balanced");
  const [rippleCount, setRippleCount] = useState<number>(0);

  const drawFrame = useCallback(
    (now: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const { width, height } = sizeRef.current;
      const step = DENSITY_STEP[density];

      ctx.clearRect(0, 0, width, height);

      // Base surface fill harmonized with portfolio canvas tokens
      ctx.fillStyle = isDark ? "#07090F" : "#FAF9F6";
      ctx.fillRect(0, 0, width, height);

      const px = pointerRef.current.active
        ? pointerRef.current.x * width
        : width * 0.5 +
          (reducedMotion ? 0 : Math.sin(now * 0.0008) * width * 0.14);
      const py = pointerRef.current.active
        ? pointerRef.current.y * height
        : height * 0.5 +
          (reducedMotion ? 0 : Math.cos(now * 0.0007) * height * 0.12);

      // Aurora Spotlight Wash
      const radius = Math.max(width, height) * 0.56;
      const gradient = ctx.createRadialGradient(px, py, 10, px, py, radius);
      if (spectrum === "blue") {
        gradient.addColorStop(
          0,
          isDark ? "rgba(59,130,246,0.34)" : "rgba(59,130,246,0.22)"
        );
        gradient.addColorStop(
          0.55,
          isDark ? "rgba(37,99,235,0.12)" : "rgba(96,165,250,0.08)"
        );
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (spectrum === "gold") {
        gradient.addColorStop(
          0,
          isDark ? "rgba(245,208,97,0.30)" : "rgba(212,175,55,0.24)"
        );
        gradient.addColorStop(
          0.55,
          isDark ? "rgba(212,175,55,0.10)" : "rgba(200,155,43,0.07)"
        );
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        gradient.addColorStop(
          0,
          isDark ? "rgba(245,208,97,0.24)" : "rgba(212,175,55,0.19)"
        );
        gradient.addColorStop(
          0.38,
          isDark ? "rgba(59,130,246,0.22)" : "rgba(59,130,246,0.16)"
        );
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Filter active ripples; clamp age >= 0 so frame timestamps never go negative
      const activeRipples: Ripple[] = [];
      for (const ripple of ripplesRef.current) {
        const age = Math.max(0, now - ripple.startedAt);
        if (age < RIPPLE_DURATION_MS) {
          activeRipples.push(ripple);
        }
      }
      ripplesRef.current = activeRipples;

      // Micro-Dot Matrix reacting to spotlight + ripple waves
      const maxInfluence = Math.min(width, height) * 0.62;
      const offsetX = (width % step) / 2 || step / 2;
      const offsetY = (height % step) / 2 || step / 2;

      for (let gx = offsetX; gx < width; gx += step) {
        for (let gy = offsetY; gy < height; gy += step) {
          const dist = Math.hypot(gx - px, gy - py);
          const spotFactor = Math.max(0, 1 - dist / maxInfluence);

          let waveEnergy = 0;
          if (!reducedMotion) {
            for (const ripple of activeRipples) {
              const age = Math.max(0, now - ripple.startedAt);
              const progress = Math.min(1, age / RIPPLE_DURATION_MS);
              const waveRadius = progress * RIPPLE_MAX_RADIUS;
              const rDist = Math.hypot(gx - ripple.x, gy - ripple.y);
              const ringGap = Math.abs(rDist - waveRadius);
              if (ringGap < 34) {
                const fade = 1 - progress;
                waveEnergy = Math.max(
                  waveEnergy,
                  (1 - ringGap / 34) * fade * 1.15
                );
              }
            }
          }

          const energy = Math.min(1, spotFactor * 0.8 + waveEnergy);
          const dotRadius = 1.1 + energy * 1.9;

          if (energy > 0.5) {
            ctx.fillStyle =
              spectrum === "blue"
                ? isDark
                  ? `rgba(96, 165, 250, ${0.48 + energy * 0.5})`
                  : `rgba(37, 99, 235, ${0.45 + energy * 0.5})`
                : isDark
                  ? `rgba(245, 208, 97, ${0.48 + energy * 0.5})`
                  : `rgba(180, 125, 16, ${0.48 + energy * 0.5})`;
          } else if (energy > 0.16) {
            ctx.fillStyle =
              spectrum === "gold"
                ? isDark
                  ? `rgba(212, 175, 55, ${0.28 + energy * 0.45})`
                  : `rgba(180, 125, 16, ${0.25 + energy * 0.4})`
                : isDark
                  ? `rgba(96, 165, 250, ${0.28 + energy * 0.45})`
                  : `rgba(37, 99, 235, ${0.24 + energy * 0.4})`;
          } else {
            ctx.fillStyle = isDark
              ? "rgba(255, 255, 255, 0.16)"
              : "rgba(15, 23, 42, 0.16)";
          }

          ctx.beginPath();
          ctx.arc(gx, gy, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw expanding high-contrast ripple rings
      if (!reducedMotion) {
        for (const ripple of activeRipples) {
          const age = Math.max(0, now - ripple.startedAt);
          const progress = Math.min(1, age / RIPPLE_DURATION_MS);
          const r = Math.max(0.5, progress * RIPPLE_MAX_RADIUS);
          const alpha = (1 - progress) * (isDark ? 0.78 : 0.7);

          ctx.strokeStyle =
            spectrum === "gold"
              ? isDark
                ? `rgba(245, 208, 97, ${alpha})`
                : `rgba(180, 125, 16, ${alpha})`
              : isDark
                ? `rgba(96, 165, 250, ${alpha})`
                : `rgba(37, 99, 235, ${alpha})`;
          ctx.lineWidth = 1.8 - progress * 0.8;
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, r, 0, Math.PI * 2);
          ctx.stroke();

          // Soft secondary echo ring
          if (r > 18) {
            ctx.strokeStyle =
              spectrum === "blue"
                ? isDark
                  ? `rgba(96, 165, 250, ${alpha * 0.45})`
                  : `rgba(37, 99, 235, ${alpha * 0.4})`
                : isDark
                  ? `rgba(245, 208, 97, ${alpha * 0.5})`
                  : `rgba(180, 125, 16, ${alpha * 0.45})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ripple.x, ripple.y, Math.max(0.5, r - 16), 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (staticPulseRef.current) {
        const { x, y } = staticPulseRef.current;
        ctx.strokeStyle = isDark
          ? "rgba(245, 208, 97, 0.55)"
          : "rgba(180, 125, 16, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(x, y, 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x, y, 16, 0, Math.PI * 2);
        ctx.stroke();
      }
    },
    [density, isDark, reducedMotion, spectrum]
  );

  useEffect(() => {
    drawFrameRef.current = drawFrame;
  }, [drawFrame]);

  const stopLoop = useCallback(() => {
    if (rafIdRef.current !== 0) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (reducedMotion || !isVisibleRef.current || rafIdRef.current !== 0) {
      return;
    }

    const tick = (now: number) => {
      if (!isVisibleRef.current || reducedMotion) {
        rafIdRef.current = 0;
        return;
      }

      // Schedule next frame BEFORE drawing so a transient error cannot permanently kill the loop
      rafIdRef.current = window.requestAnimationFrame(tick);
      drawFrameRef.current(now);
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [reducedMotion]);

  const wakeLoop = useCallback(() => {
    if (reducedMotion) {
      drawFrameRef.current(performance.now());
      return;
    }
    drawFrameRef.current(performance.now());
    startLoop();
  }, [reducedMotion, startLoop]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const syncCanvasSize = (nextWidth?: number, nextHeight?: number) => {
      const rect = wrapper.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(nextWidth ?? rect.width));
      const height = Math.max(1, Math.floor(nextHeight ?? rect.height));

      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawFrameRef.current(performance.now());
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      syncCanvasSize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = Boolean(entries[0]?.isIntersecting);
        isVisibleRef.current = visible;
        if (visible && !reducedMotion) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrapper);

    if (reducedMotion) {
      stopLoop();
      drawFrameRef.current(performance.now());
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [reducedMotion, startLoop, stopLoop]);

  // Redraw immediately when theme, spectrum, or density changes
  useEffect(() => {
    drawFrame(performance.now());
  }, [drawFrame]);

  const emitRipple = (x: number, y: number) => {
    const safeX = Math.min(sizeRef.current.width, Math.max(0, x));
    const safeY = Math.min(sizeRef.current.height, Math.max(0, y));

    if (reducedMotion) {
      staticPulseRef.current = { x: safeX, y: safeY };
    } else {
      ripplesRef.current.push({
        x: safeX,
        y: safeY,
        startedAt: performance.now(),
      });
    }

    setRippleCount((prev) => prev + 1);
    isVisibleRef.current = true;
    wakeLoop();
  };

  const getCanvasCoordinates = (
    event: React.PointerEvent<HTMLCanvasElement>
  ): { x: number; y: number } => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.min(
      sizeRef.current.width,
      Math.max(0, event.clientX - rect.left)
    );
    const y = Math.min(
      sizeRef.current.height,
      Math.max(0, event.clientY - rect.top)
    );
    return { x, y };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(event);
    const width = Math.max(1, sizeRef.current.width);
    const height = Math.max(1, sizeRef.current.height);
    pointerRef.current = {
      x: x / width,
      y: y / height,
      active: true,
    };
    if (reducedMotion) {
      drawFrameRef.current(performance.now());
    } else {
      startLoop();
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(event);
    const width = Math.max(1, sizeRef.current.width);
    const height = Math.max(1, sizeRef.current.height);
    pointerRef.current = {
      x: x / width,
      y: y / height,
      active: true,
    };
    emitRipple(x, y);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    if (reducedMotion) {
      drawFrameRef.current(performance.now());
    }
  };

  return (
    <section className="border-border-subtle bg-surface/85 flex h-full flex-col gap-5 rounded-2xl border p-6 backdrop-blur-sm">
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

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {(["dual", "blue", "gold"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={spectrum === mode}
              onClick={() => setSpectrum(mode)}
              className={cn(
                "focus-visible:ring-gold-bright tactile-press min-h-8 cursor-pointer rounded-full border px-3 py-1 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                spectrum === mode
                  ? "border-gold-core bg-gold-core/15 text-gold-text font-semibold"
                  : "border-border-subtle bg-canvas/70 text-muted hover:text-foreground"
              )}
            >
              {t(`spectrum.${mode}`)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(["compact", "balanced", "airy"] as const).map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={density === level}
              onClick={() => setDensity(level)}
              className={cn(
                "focus-visible:ring-gold-bright tactile-press min-h-8 cursor-pointer rounded-full border px-3 py-1 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                density === level
                  ? "border-blue-500/50 bg-blue-500/15 font-semibold text-blue-700 dark:text-sky-300"
                  : "border-border-subtle bg-canvas/70 text-muted hover:text-foreground"
              )}
            >
              {t(`density.${level}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Canvas Surface */}
      <div
        ref={wrapperRef}
        className="border-border-strong relative h-[260px] w-full overflow-hidden rounded-xl border sm:h-[290px]"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerDown}
          onPointerLeave={handlePointerLeave}
          role="img"
          aria-label={t("canvasAriaLabel")}
          className="block h-full w-full cursor-crosshair touch-pan-y"
        />
        <span className="border-border-subtle bg-glass text-muted pointer-events-none absolute right-3 bottom-3 rounded-full border px-2.5 py-1 font-sans text-[11px] backdrop-blur-md">
          {reducedMotion ? (
            t("staticMode")
          ) : (
            <>
              <span className="hidden can-hover:inline">
                {t("clickHintDesktop")}
              </span>
              <span className="inline can-hover:hidden">
                {t("clickHintTouch")}
              </span>
            </>
          )}
        </span>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted font-mono text-[11px]">
          {t("pulsesLabel", { count: rippleCount })}
        </span>
        <button
          type="button"
          onClick={() =>
            emitRipple(sizeRef.current.width * 0.5, sizeRef.current.height * 0.5)
          }
          data-cursor="pointer"
          className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 tactile-press focus-visible:ring-gold-bright inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
        >
          <Radio className="text-gold-text h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("emitPulse")}</span>
        </button>
      </div>
    </section>
  );
}
