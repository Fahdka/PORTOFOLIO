"use client";

import { useEffect, useRef, useState } from "react";
import { Accessibility, Gamepad2, Layers, Radio, Sliders } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { SignalCatchGame } from "@/components/lab/signal-catch-game";
import { SpringPhysicsSandbox } from "@/components/lab/spring-physics-sandbox";
import { SpotlightShaderCanvas } from "@/components/lab/spotlight-shader-canvas";
import { TokenInspector } from "@/components/lab/token-inspector";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LabTab = "all" | "physics" | "shader" | "tokens" | "game";

const LAB_TABS: ReadonlyArray<{
  id: LabTab;
  icon: typeof Sliders;
}> = [
  { id: "all", icon: Layers },
  { id: "physics", icon: Sliders },
  { id: "shader", icon: Radio },
  { id: "tokens", icon: Accessibility },
  { id: "game", icon: Gamepad2 },
];

const VALID_TABS = new Set<LabTab>(LAB_TABS.map((tab) => tab.id));

function readInitialTab(): LabTab {
  if (typeof window === "undefined") return "all";
  const tabParam = new URLSearchParams(window.location.search).get("tab");
  if (tabParam && VALID_TABS.has(tabParam as LabTab)) {
    return tabParam as LabTab;
  }
  return "all";
}

export function LabWorkspace() {
  const t = useTranslations("Lab");
  const osReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<LabTab>(() => readInitialTab());
  const [layoutArmed, setLayoutArmed] = useState(false);
  const [simulateReducedMotion, setSimulateReducedMotion] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const armLayout = () => {
    if (!layoutArmed) setLayoutArmed(true);
  };

  useEffect(() => {
    const handleLabTabEvent = (event: Event) => {
      const customEvent = event as CustomEvent<string>;
      const nextTab = customEvent.detail;
      if (nextTab && VALID_TABS.has(nextTab as LabTab)) {
        setActiveTab(nextTab as LabTab);
      }
    };

    window.addEventListener("fahdka:lab-tab", handleLabTabEvent);
    return () => {
      window.removeEventListener("fahdka:lab-tab", handleLabTabEvent);
    };
  }, []);

  const handleTabKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = LAB_TABS.findIndex((tab) => tab.id === activeTab);
    let nextIndex = currentIndex;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % LAB_TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + LAB_TABS.length) % LAB_TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = LAB_TABS.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setActiveTab(LAB_TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const effectiveReducedMotion =
    Boolean(osReducedMotion) || simulateReducedMotion;
  const canAnimateLayout = !effectiveReducedMotion && layoutArmed;

  const showPhysics = activeTab === "all" || activeTab === "physics";
  const showShader = activeTab === "all" || activeTab === "shader";
  const showTokens = activeTab === "all" || activeTab === "tokens";
  const showGame = activeTab === "all" || activeTab === "game";

  return (
    <div className="space-y-8">
      {/* Control Bar: Experiment Filter Tabs + Reduced Motion Toggle */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label={t("eyebrow")}
          onKeyDown={handleTabKeyDown}
          onPointerEnter={armLayout}
          onFocusCapture={armLayout}
          onPointerDown={armLayout}
          className="border-border-subtle bg-surface/80 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border p-1.5 backdrop-blur-sm sm:rounded-full"
        >
          {LAB_TABS.map(({ id, icon: Icon }, index) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`lab-tab-${id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="lab-tabpanel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTab(id)}
                data-cursor="pointer"
                className={cn(
                  "focus-visible:ring-gold-bright tactile-press relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                  isActive
                    ? canAnimateLayout
                      ? "text-gold-ink font-semibold"
                      : "bg-gold-core text-gold-ink font-semibold shadow-sm"
                    : "text-muted hover:text-ink hover:bg-surface-elevated/70"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={canAnimateLayout ? "lab-tab-pill" : undefined}
                    transition={motionSprings.snappy}
                    className="bg-gold-core gold-glow pointer-events-none absolute inset-0 rounded-full shadow-sm"
                  />
                )}
                <Icon
                  className="relative z-10 h-3.5 w-3.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="relative z-10">{t(`tabs.${id}`)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {osReducedMotion && (
            <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 font-sans text-[11px] font-medium text-amber-700 dark:text-amber-300">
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
              "border-border-strong bg-surface/85 tactile-press focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center gap-2.5 rounded-full border px-4 font-sans text-xs font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-75",
              effectiveReducedMotion
                ? "border-gold-core/60 text-gold-text font-semibold"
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
      <div
        role="tabpanel"
        id="lab-tabpanel"
        aria-labelledby={`lab-tab-${activeTab}`}
        className="grid gap-6 lg:grid-cols-2"
      >
        {showGame && (
          <div className="min-w-0 lg:col-span-2">
            <SignalCatchGame reducedMotion={effectiveReducedMotion} />
          </div>
        )}

        {showPhysics && (
          <div className="min-w-0 lg:col-span-2">
            <SpringPhysicsSandbox reducedMotion={effectiveReducedMotion} />
          </div>
        )}

        {showShader && (
          <div
            className={cn("min-w-0", activeTab === "shader" && "lg:col-span-2")}
          >
            <SpotlightShaderCanvas reducedMotion={effectiveReducedMotion} />
          </div>
        )}

        {showTokens && (
          <div
            className={cn("min-w-0", activeTab === "tokens" && "lg:col-span-2")}
          >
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
