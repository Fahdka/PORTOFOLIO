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
  compact: 24,
  balanced: 34,
  airy: 48,
};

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
  const isVisibleRef = useRef<boolean>(true);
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

      // Base surface fill
      ctx.fillStyle = isDark ? "#07090F" : "#FAF9F6";
      ctx.fillRect(0, 0, width, height);

      const px = pointerRef.current.active
        ? pointerRef.current.x * width
        : width * 0.5 + (reducedMotion ? 0 : Math.sin(now * 0.0008) * width * 0.14);
      const py = pointerRef.current.active
        ? pointerRef.current.y * height
        : height * 0.5 + (reducedMotion ? 0 : Math.cos(now * 0.0007) * height * 0.12);

      // Aurora Spotlight Wash
      const radius = Math.max(width, height) * 0.56;
      const gradient = ctx.createRadialGradient(px, py, 10, px, py, radius);
      if (spectrum === "blue") {
        gradient.addColorStop(0, isDark ? "rgba(59,130,246,0.34)" : "rgba(59,130,246,0.24)");
        gradient.addColorStop(0.55, isDark ? "rgba(37,99,235,0.12)" : "rgba(96,165,250,0.08)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      } else if (spectrum === "gold") {
        gradient.addColorStop(0, isDark ? "rgba(245,208,97,0.30)" : "rgba(212,175,55,0.24)");
        gradient.addColorStop(0.55, isDark ? "rgba(212,175,55,0.10)" : "rgba(200,155,43,0.07)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      } else {
        gradient.addColorStop(0, isDark ? "rgba(245,208,97,0.26)" : "rgba(212,175,55,0.20)");
        gradient.addColorStop(0.36, isDark ? "rgba(59,130,246,0.24)" : "rgba(59,130,246,0.18)");
        gradient.addColorStop(1, "rgba(0,0,0,0)");
      }
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      // Active Ripples
      const activeRipples: Ripple[] = [];
      for (const ripple of ripplesRef.current) {
        const age = now - ripple.startedAt;
        if (age < 1300) {
          activeRipples.push(ripple);
        }
      }
      ripplesRef.current = activeRipples;

      // Grid Crosses reacting to spotlight + ripples
      const maxInfluence = Math.min(width, height) * 0.6;
      const offsetX = ((width % step) / 2) || step / 2;
      const offsetY = ((height % step) / 2) || step / 2;

      for (let gx = offsetX; gx < width; gx += step) {
        for (let gy = offsetY; gy < height; gy += step) {
          const dist = Math.hypot(gx - px, gy - py);
          const spotFactor = Math.max(0, 1 - dist / maxInfluence);

          let waveEnergy = 0;
          if (!reducedMotion) {
            for (const ripple of activeRipples) {
              const rDist = Math.hypot(gx - ripple.x, gy - ripple.y);
              const waveRadius = ((now - ripple.startedAt) / 1000) * 340;
              const ringGap = Math.abs(rDist - waveRadius);
              if (ringGap < 28) {
                const fade = 1 - (now - ripple.startedAt) / 1300;
                waveEnergy = Math.max(
                  waveEnergy,
                  (1 - ringGap / 28) * Math.max(0, fade)
                );
              }
            }
          }

          const energy = Math.min(1, spotFactor * 0.85 + waveEnergy);
          const arm = 2.5 + energy * 4.5;

          if (energy > 0.55) {
            ctx.strokeStyle =
              spectrum === "blue"
                ? isDark
                  ? `rgba(96, 165, 250, ${0.35 + energy * 0.6})`
                  : `rgba(37, 99, 235, ${0.32 + energy * 0.58})`
                : isDark
                  ? `rgba(245, 208, 97, ${0.35 + energy * 0.6})`
                  : `rgba(180, 130, 20, ${0.35 + energy * 0.55})`;
          } else if (energy > 0.18) {
            ctx.strokeStyle =
              spectrum === "gold"
                ? isDark
                  ? `rgba(212, 175, 55, ${0.22 + energy * 0.4})`
                  : `rgba(160, 118, 20, ${0.18 + energy * 0.35})`
                : isDark
                  ? `rgba(59, 130, 246, ${0.22 + energy * 0.45})`
                  : `rgba(37, 99, 235, ${0.18 + energy * 0.38})`;
          } else {
            ctx.strokeStyle = isDark
              ? "rgba(255, 255, 255, 0.11)"
              : "rgba(15, 23, 42, 0.10)";
          }

          ctx.lineWidth = energy > 0.4 ? 1.5 : 1;
          ctx.beginPath();
          ctx.moveTo(gx - arm, gy);
          ctx.lineTo(gx + arm, gy);
          ctx.moveTo(gx, gy - arm);
          ctx.lineTo(gx, gy + arm);
          ctx.stroke();
        }
      }

      // Draw expanding ripple rings
      if (!reducedMotion) {
        for (const ripple of activeRipples) {
          const progress = (now - ripple.startedAt) / 1300;
          const r = progress * 340;
          ctx.strokeStyle =
            spectrum === "gold"
              ? `rgba(245, 208, 97, ${(1 - progress) * 0.55})`
              : `rgba(96, 165, 250, ${(1 - progress) * 0.55})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(ripple.x, ripple.y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    },
    [density, isDark, reducedMotion, spectrum]
  );

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(entry.contentRect.width));
      const height = Math.max(1, Math.floor(entry.contentRect.height));

      sizeRef.current = { width, height };
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      drawFrame(performance.now());
    });
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(wrapper);

    if (reducedMotion) {
      drawFrame(performance.now());
      return () => {
        resizeObserver.disconnect();
        intersectionObserver.disconnect();
      };
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (isVisibleRef.current) {
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [drawFrame, reducedMotion]);

  const emitRipple = (x: number, y: number) => {
    ripplesRef.current.push({
      x,
      y,
      startedAt: performance.now(),
    });
    setRippleCount((prev) => prev + 1);
    if (reducedMotion) {
      drawFrame(performance.now());
    }
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const width = Math.max(1, sizeRef.current.width);
    const height = Math.max(1, sizeRef.current.height);
    const x = Math.min(width, Math.max(0, event.nativeEvent.offsetX));
    const y = Math.min(height, Math.max(0, event.nativeEvent.offsetY));
    pointerRef.current = {
      x: x / width,
      y: y / height,
      active: true,
    };
    if (reducedMotion) {
      drawFrame(performance.now());
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    if (reducedMotion) {
      drawFrame(performance.now());
    }
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const width = Math.max(1, sizeRef.current.width);
    const height = Math.max(1, sizeRef.current.height);
    const x = Math.min(width, Math.max(0, event.nativeEvent.offsetX));
    const y = Math.min(height, Math.max(0, event.nativeEvent.offsetY));
    emitRipple(x, y);
  };

  return (
    <section className="border-border-subtle bg-surface/85 flex h-full flex-col gap-5 rounded-2xl border p-6 backdrop-blur-sm">
      <div className="space-y-1.5">
        <span className="text-gold-text font-mono text-[11px] font-medium tracking-[0.12em] uppercase">
          02 // {t("eyebrow")}
        </span>
        <h2 className="font-display text-foreground text-xl font-bold tracking-tight sm:text-2xl">
          {t("title")}
        </h2>
        <p className="text-muted text-sm leading-relaxed">{t("description")}</p>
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
                "focus-visible:ring-gold-bright min-h-7 cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:outline-none",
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
                "focus-visible:ring-gold-bright min-h-7 cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors focus-visible:ring-2 focus-visible:outline-none",
                density === level
                  ? "border-blue-500/50 bg-blue-500/15 text-blue-700 dark:text-sky-300 font-semibold"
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
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          role="img"
          aria-label={t("canvasAriaLabel")}
          className="block h-full w-full cursor-crosshair"
        />
        <span className="border-border-subtle bg-glass text-muted pointer-events-none absolute right-3 bottom-3 rounded-full border px-2.5 py-1 font-mono text-[10px] backdrop-blur-md">
          {reducedMotion ? t("staticMode") : t("clickHint")}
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
          className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 focus-visible:ring-gold-bright inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 font-mono text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
        >
          <Radio className="text-gold-text h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("emitPulse")}</span>
        </button>
      </div>
    </section>
  );
}
