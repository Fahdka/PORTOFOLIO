"use client";

import { useState } from "react";
import { Accessibility, Layers, Sparkles, Sliders } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { SpringPhysicsSandbox } from "@/components/lab/spring-physics-sandbox";
import { SpotlightShaderCanvas } from "@/components/lab/spotlight-shader-canvas";
import { TokenInspector } from "@/components/lab/token-inspector";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LabTab = "all" | "physics" | "shader" | "tokens";

const LAB_TABS: ReadonlyArray<{
  id: LabTab;
  icon: typeof Sliders;
}> = [
  { id: "all", icon: Layers },
  { id: "physics", icon: Sliders },
  { id: "shader", icon: Sparkles },
  { id: "tokens", icon: Accessibility },
];

export function LabWorkspace() {
  const t = useTranslations("Lab");
  const osReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<LabTab>("all");
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);

  const effectiveReducedMotion =
    Boolean(osReducedMotion) || simulateReducedMotion;

  const showPhysics = activeTab === "all" || activeTab === "physics";
  const showShader = activeTab === "all" || activeTab === "shader";
  const showTokens = activeTab === "all" || activeTab === "tokens";

  return (
    <div className="space-y-8">
      {/* Control Bar: Experiment Filter Tabs + Reduced Motion Toggle */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label={t("eyebrow")}
          className="border-border-subtle bg-surface/80 inline-flex flex-wrap gap-1 rounded-full border p-1.5 backdrop-blur-sm"
        >
          {LAB_TABS.map(({ id, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(id)}
                data-cursor="pointer"
                className={cn(
                  "focus-visible:ring-gold-bright relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                  isActive
                    ? "text-canvas"
                    : "text-muted hover:text-foreground"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={
                      effectiveReducedMotion ? undefined : "lab-tab-pill"
                    }
                    transition={motionSprings.snappy}
                    className="cta-luminous-gold gold-glow absolute inset-0 rounded-full"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
                <span className="relative z-10">{t(`tabs.${id}`)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {osReducedMotion && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-700 dark:text-amber-300">
              {t("osReducedMotionActive")}
            </span>
          )}

          <button
            type="button"
            role="switch"
            aria-checked={effectiveReducedMotion}
            onClick={() => setSimulateReducedMotion((prev) => !prev)}
            disabled={Boolean(osReducedMotion)}
            data-cursor="pointer"
            className={cn(
              "border-border-strong bg-surface/85 focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-full border px-4 font-mono text-xs backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75",
              effectiveReducedMotion
                ? "border-gold-core/60 text-gold-text"
                : "text-muted hover:text-foreground"
            )}
          >
            <Accessibility className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("reducedMotionToggle")}</span>
            <span
              aria-hidden="true"
              className={cn(
                "relative inline-flex h-4 w-7 items-center rounded-full border transition-colors",
                effectiveReducedMotion
                  ? "border-gold-core bg-gold-core/30"
                  : "border-border-strong bg-canvas"
              )}
            >
              <span
                className={cn(
                  "h-2.5 w-2.5 rounded-full transition-transform",
                  effectiveReducedMotion
                    ? "bg-gold-bright translate-x-3.5"
                    : "bg-muted translate-x-0.5"
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Bento Showcase Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {showPhysics && (
          <div className={cn(activeTab === "all" ? "lg:col-span-2" : "lg:col-span-2")}>
            <SpringPhysicsSandbox reducedMotion={effectiveReducedMotion} />
          </div>
        )}

        {showShader && (
          <div className={cn(activeTab === "shader" && "lg:col-span-2")}>
            <SpotlightShaderCanvas reducedMotion={effectiveReducedMotion} />
          </div>
        )}

        {showTokens && (
          <div className={cn(activeTab === "tokens" && "lg:col-span-2")}>
            <TokenInspector
              reducedMotion={effectiveReducedMotion}
              osReducedMotion={Boolean(osReducedMotion)}
              onToggleSimulateReducedMotion={() =>
                setSimulateReducedMotion((prev) => !prev)
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
