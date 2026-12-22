"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Activity, Check, Copy, Play, RotateCcw } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type SpringParams = {
  stiffness: number;
  damping: number;
  mass: number;
};

const PRESETS: ReadonlyArray<{
  id: "snappy" | "smooth" | "bouncy" | "heavy";
  params: SpringParams;
}> = [
  { id: "snappy", params: { stiffness: 420, damping: 30, mass: 0.8 } },
  { id: "smooth", params: { stiffness: 220, damping: 28, mass: 1.0 } },
  { id: "bouncy", params: { stiffness: 360, damping: 14, mass: 0.9 } },
  { id: "heavy", params: { stiffness: 160, damping: 22, mass: 2.2 } },
];

const PHYSICS_PILLS = [
  {
    label: "60fps",
    tone: "border-blue-500/35 bg-blue-500/10 text-blue-700 dark:text-sky-300",
  },
  {
    label: "Spring",
    tone: "border-gold-core/45 bg-gold-core/10 text-gold-text",
  },
  {
    label: "Tactile",
    tone: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  {
    label: "Motion",
    tone: "border-violet-500/35 bg-violet-500/10 text-violet-700 dark:text-violet-300",
  },
] as const;

type SpringSliderProps = {
  label: string;
  displayValue: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
};

function SpringSlider({
  label,
  displayValue,
  min,
  max,
  step,
  value,
  onChange,
}: SpringSliderProps) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={id} className="text-foreground font-sans font-medium">
          {label}
        </label>
        <span
          aria-hidden="true"
          className="text-gold-text font-mono font-semibold"
        >
          {displayValue}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={`${label}: ${displayValue}`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="accent-gold-core h-1.5 w-full cursor-pointer rounded-lg"
      />
    </div>
  );
}

type SpringPhysicsSandboxProps = {
  reducedMotion: boolean;
};

export function SpringPhysicsSandbox({
  reducedMotion,
}: SpringPhysicsSandboxProps) {
  const t = useTranslations("Lab.physics");
  const playfieldRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLButtonElement>(null);
  const magnetRectRef = useRef<DOMRect | null>(null);
  const [trackTravel, setTrackTravel] = useState(180);
  const [params, setParams] = useState<SpringParams>({
    stiffness: 420,
    damping: 30,
    mass: 0.8,
  });
  const [impulseTarget, setImpulseTarget] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  // Measure track inner width dynamically via ResizeObserver so GPU `x` travel never clips
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? 0;
      // padding 8px left + 8px right (px-2) + 36px orb (w-9) = 52px
      setTrackTravel(Math.max(0, Math.floor(width - 52)));
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  const springConfig = {
    stiffness: params.stiffness,
    damping: params.damping,
    mass: params.mass,
  };

  const magnetX = useMotionValue(0);
  const magnetY = useMotionValue(0);
  const springMagnetX = useSpring(magnetX, springConfig);
  const springMagnetY = useSpring(magnetY, springConfig);

  const handleMagnetEnter = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    magnetRectRef.current = event.currentTarget.getBoundingClientRect();
  };

  const handleMagnetMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion) return;
    const rect =
      magnetRectRef.current ?? event.currentTarget.getBoundingClientRect();
    magnetRectRef.current = rect;
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    magnetX.set(dx * 0.32);
    magnetY.set(dy * 0.32);
  };

  const handleMagnetLeave = () => {
    magnetRectRef.current = null;
    magnetX.set(0);
    magnetY.set(0);
  };

  const triggerImpulse = () => {
    setImpulseTarget((prev) => (prev === 0 ? 1 : 0));
  };

  const configSnippet = JSON.stringify(
    {
      type: "spring",
      stiffness: params.stiffness,
      damping: params.damping,
      mass: params.mass,
    },
    null,
    2
  );

  const handleCopyConfig = async () => {
    try {
      await navigator.clipboard.writeText(configSnippet);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const activePreset = PRESETS.find(
    (preset) =>
      preset.params.stiffness === params.stiffness &&
      preset.params.damping === params.damping &&
      preset.params.mass === params.mass
  )?.id;

  return (
    <section className="border-border-subtle bg-surface/85 rounded-2xl border p-6 backdrop-blur-sm sm:p-7">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <h2 className="font-display text-foreground text-2xl font-bold tracking-[-0.025em]">
            {t("title")}
          </h2>
          <p className="text-muted max-w-2xl font-sans text-sm leading-relaxed">
            {t("description")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setParams(PRESETS[0].params)}
          data-cursor="pointer"
          className="border-border-strong bg-canvas/80 text-muted hover:border-gold-core/50 hover:text-foreground tactile-press focus-visible:ring-gold-bright inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 self-start rounded-full border px-3.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t("reset")}</span>
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Column */}
        <div className="min-w-0 space-y-5 lg:col-span-5">
          {/* Presets */}
          <div className="space-y-2">
            <span className="text-muted block font-sans text-xs font-medium">
              {t("presetsLabel")}
            </span>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => {
                const isSelected = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setParams(preset.params)}
                    data-cursor="pointer"
                    className={cn(
                      "focus-visible:ring-gold-bright tactile-press min-h-8 cursor-pointer rounded-full border px-3 py-1 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                      isSelected
                        ? "border-gold-core bg-gold-core/15 text-gold-text font-semibold"
                        : "border-border-subtle bg-canvas/70 text-muted hover:border-border-strong hover:text-foreground"
                    )}
                  >
                    {t(`presets.${preset.id}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Sliders */}
          <div className="border-border-subtle bg-canvas/65 space-y-4 rounded-xl border p-4">
            <SpringSlider
              label={t("stiffness")}
              displayValue={String(params.stiffness)}
              min={80}
              max={700}
              step={10}
              value={params.stiffness}
              onChange={(stiffness) =>
                setParams((prev) => ({ ...prev, stiffness }))
              }
            />

            <SpringSlider
              label={t("damping")}
              displayValue={String(params.damping)}
              min={8}
              max={60}
              step={1}
              value={params.damping}
              onChange={(damping) =>
                setParams((prev) => ({ ...prev, damping }))
              }
            />

            <SpringSlider
              label={t("mass")}
              displayValue={params.mass.toFixed(1)}
              min={0.2}
              max={3.0}
              step={0.1}
              value={params.mass}
              onChange={(mass) => setParams((prev) => ({ ...prev, mass }))}
            />
          </div>

          {/* Live Transition Config */}
          <div className="border-border-subtle bg-canvas/85 min-w-0 overflow-hidden rounded-xl border">
            <div className="border-border-subtle flex items-center justify-between border-b px-3.5 py-2">
              <span className="text-muted font-mono text-[10px]">
                motion/react transition
              </span>
              <button
                type="button"
                onClick={handleCopyConfig}
                className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex min-h-6 cursor-pointer items-center gap-1 rounded px-2 font-sans text-[11px] font-medium focus-visible:ring-2 focus-visible:outline-none"
              >
                {copied ? (
                  <Check
                    className="h-3 w-3 text-emerald-500"
                    aria-hidden="true"
                  />
                ) : (
                  <Copy className="h-3 w-3" aria-hidden="true" />
                )}
                <span>{copied ? t("copied") : t("copy")}</span>
              </button>
            </div>
            <pre className="text-foreground/90 max-w-full overflow-x-auto p-3.5 font-mono text-xs leading-relaxed">
              <code>{configSnippet}</code>
            </pre>
          </div>
        </div>

        {/* Interactive Playfield Column */}
        <div
          ref={playfieldRef}
          className="border-border-strong bg-canvas/85 bg-micro-dot-matrix relative flex min-h-[320px] min-w-0 flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl border p-5 sm:p-6 lg:col-span-7"
        >
          {/* Impulse Orb Track (Click/tap directly or use button) */}
          <div className="w-full space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-muted font-sans text-xs font-medium">
                {t("impulseLabel")}
              </span>
              <button
                type="button"
                onClick={triggerImpulse}
                data-cursor="pointer"
                className="border-border-strong bg-surface hover:border-gold-core/50 text-foreground tactile-press focus-visible:ring-gold-bright inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
              >
                <Play className="text-gold-text h-3 w-3" aria-hidden="true" />
                <span>{t("triggerImpulse")}</span>
              </button>
            </div>

            <button
              ref={trackRef}
              type="button"
              onClick={triggerImpulse}
              aria-label={t("triggerImpulse")}
              className="border-border-subtle bg-surface/80 hover:border-gold-core/45 focus-visible:ring-gold-bright relative flex h-12 w-full cursor-pointer items-center overflow-hidden rounded-full border px-2 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <motion.span
                animate={{ x: impulseTarget === 1 ? trackTravel : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", ...springConfig }
                }
                className="cta-luminous-gold gold-glow flex h-9 w-9 shrink-0 items-center justify-center rounded-full"
              >
                <Activity
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </motion.span>
            </button>
          </div>

          {/* Magnetic Target Button */}
          <div className="flex flex-col items-center gap-2">
            <motion.button
              type="button"
              onPointerEnter={handleMagnetEnter}
              onPointerMove={handleMagnetMove}
              onPointerLeave={handleMagnetLeave}
              onPointerUp={handleMagnetLeave}
              onPointerCancel={handleMagnetLeave}
              style={{
                x: reducedMotion ? 0 : springMagnetX,
                y: reducedMotion ? 0 : springMagnetY,
              }}
              whileTap={reducedMotion ? undefined : { scale: 0.94 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", ...springConfig }
              }
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-12 cursor-pointer items-center justify-center rounded-full px-7 font-sans text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
            >
              {t("magneticButton")}
            </motion.button>
            <span className="text-muted text-center font-sans text-xs">
              {reducedMotion ? (
                t("reducedActiveHint")
              ) : (
                <>
                  <span className="hidden can-hover:inline">
                    {t("magneticHintDesktop")}
                  </span>
                  <span className="inline can-hover:hidden">
                    {t("magneticHintTouch")}
                  </span>
                </>
              )}
            </span>
          </div>

          {/* Immediately Draggable Physics Pills (Works on first touch on Mobile) */}
          <div className="flex w-full flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {PHYSICS_PILLS.map((pill) => (
                <motion.span
                  key={pill.label}
                  drag={!reducedMotion}
                  dragConstraints={playfieldRef}
                  dragElastic={0.22}
                  dragSnapToOrigin
                  whileHover={reducedMotion ? undefined : { scale: 1.07 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.95 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { type: "spring", ...springConfig }
                  }
                  className={cn(
                    "inline-flex items-center rounded-full border px-3.5 py-1.5 font-sans text-xs font-medium backdrop-blur-sm select-none",
                    !reducedMotion &&
                      "cursor-grab touch-none active:cursor-grabbing",
                    pill.tone
                  )}
                >
                  {pill.label}
                </motion.span>
              ))}
            </div>
            <span className="text-muted font-sans text-xs">
              <span className="hidden can-hover:inline">
                {t("dragHintDesktop")}
              </span>
              <span className="inline can-hover:hidden">
                {t("dragHintTouch")}
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
