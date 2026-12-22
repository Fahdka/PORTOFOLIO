"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Gamepad2,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { motionSprings } from "@/lib/motion";
import { cn } from "@/lib/utils";

type NodeKind = "signal" | "bonus" | "error";
type GamePhase = "idle" | "playing" | "finished";

type GameNode = {
  id: number;
  kind: NodeKind;
  x: number;
  y: number;
};

type ScorePop = {
  id: number;
  x: number;
  y: number;
  text: string;
  kind: NodeKind;
};

const ROUND_SECONDS = 20;
const BEST_SCORE_KEY = "fahdka:lab:signal-catch-best";
const MAX_ACTIVE_NODES = 6;

function readStoredBest(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredBest(score: number): void {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

function computeMultiplier(streak: number): number {
  if (streak >= 10) return 4;
  if (streak >= 6) return 3;
  if (streak >= 3) return 2;
  return 1;
}

const NODE_STYLE: Record<NodeKind, string> = {
  signal:
    "border-blue-400/70 bg-blue-500/20 text-blue-600 shadow-[0_0_24px_rgba(59,130,246,0.45)] hover:bg-blue-500/30 dark:border-blue-400/80 dark:bg-blue-500/25 dark:text-blue-200",
  bonus:
    "border-[#D4A64A]/85 bg-[#D4A64A]/22 text-amber-800 shadow-[0_0_28px_rgba(212,166,74,0.52)] hover:bg-[#D4A64A]/32 dark:border-[#F5D061]/85 dark:bg-[#D4A64A]/28 dark:text-amber-100",
  error:
    "border-rose-500/75 bg-rose-500/18 text-rose-600 shadow-[0_0_22px_rgba(244,63,94,0.42)] hover:bg-rose-500/28 dark:border-rose-400/80 dark:bg-rose-500/22 dark:text-rose-200",
};

const POP_STYLE: Record<NodeKind, string> = {
  signal: "text-blue-600 dark:text-blue-300",
  bonus: "text-amber-700 dark:text-amber-300",
  error: "text-rose-600 dark:text-rose-300",
};

type SignalCatchGameProps = {
  reducedMotion: boolean;
};

export function SignalCatchGame({ reducedMotion }: SignalCatchGameProps) {
  const t = useTranslations("Lab.game");

  const [phase, setPhase] = useState<GamePhase>("idle");
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [bestScore, setBestScore] = useState<number>(() => readStoredBest());
  const [isNewBest, setIsNewBest] = useState(false);
  const [hits, setHits] = useState(0);
  const [errorHits, setErrorHits] = useState(0);
  const [nodes, setNodes] = useState<GameNode[]>([]);
  const [pops, setPops] = useState<ScorePop[]>([]);
  const [arenaFlash, setArenaFlash] = useState<"none" | "error">("none");

  const nextIdRef = useRef(1);
  const scoreRef = useRef(0);
  const phaseRef = useRef<GamePhase>("idle");
  const spawnIntervalRef = useRef<number | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);
  const nodeTimeoutsRef = useRef<Map<number, number>>(new Map());
  const popTimeoutsRef = useRef<Map<number, number>>(new Map());
  const flashTimeoutRef = useRef<number | null>(null);

  const clearAllTimers = useCallback(() => {
    if (spawnIntervalRef.current !== null) {
      window.clearInterval(spawnIntervalRef.current);
      spawnIntervalRef.current = null;
    }
    if (countdownIntervalRef.current !== null) {
      window.clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (flashTimeoutRef.current !== null) {
      window.clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = null;
    }
    nodeTimeoutsRef.current.forEach((timerId) => window.clearTimeout(timerId));
    nodeTimeoutsRef.current.clear();
    popTimeoutsRef.current.forEach((timerId) => window.clearTimeout(timerId));
    popTimeoutsRef.current.clear();
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  const finishRound = useCallback(() => {
    clearAllTimers();
    phaseRef.current = "finished";
    setPhase("finished");
    setNodes([]);
    setTimeLeft(0);
    setArenaFlash("none");

    const finalScore = scoreRef.current;
    setBestScore((prevBest) => {
      if (finalScore > prevBest) {
        writeStoredBest(finalScore);
        setIsNewBest(true);
        return finalScore;
      }
      return prevBest;
    });
  }, [clearAllTimers]);

  const spawnNode = useCallback(() => {
    if (phaseRef.current !== "playing") return;

    const id = nextIdRef.current++;
    const roll = Math.random();
    const kind: NodeKind =
      roll < 0.2 ? "error" : roll < 0.42 ? "bonus" : "signal";

    const x = Math.round(12 + Math.random() * 76);
    const y = Math.round(16 + Math.random() * 68);
    const ttlMs = kind === "bonus" ? 1350 : kind === "error" ? 1900 : 1750;

    setNodes((prev) => {
      const next = [...prev, { id, kind, x, y }];
      if (next.length > MAX_ACTIVE_NODES) {
        const dropped = next[0];
        const droppedTimer = nodeTimeoutsRef.current.get(dropped.id);
        if (droppedTimer !== undefined) {
          window.clearTimeout(droppedTimer);
          nodeTimeoutsRef.current.delete(dropped.id);
        }
        return next.slice(1);
      }
      return next;
    });

    const timeoutId = window.setTimeout(() => {
      nodeTimeoutsRef.current.delete(id);
      setNodes((prev) => prev.filter((item) => item.id !== id));
    }, ttlMs);

    nodeTimeoutsRef.current.set(id, timeoutId);
  }, []);

  const startRound = useCallback(() => {
    clearAllTimers();
    scoreRef.current = 0;
    phaseRef.current = "playing";

    setPhase("playing");
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setIsNewBest(false);
    setHits(0);
    setErrorHits(0);
    setNodes([]);
    setPops([]);
    setArenaFlash("none");

    // Seed initial nodes immediately so the arena feels responsive right away
    spawnNode();
    const firstBoost = window.setTimeout(() => spawnNode(), 240);
    nodeTimeoutsRef.current.set(-1, firstBoost);

    spawnIntervalRef.current = window.setInterval(() => {
      spawnNode();
    }, 640);

    countdownIntervalRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.setTimeout(finishRound, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [clearAllTimers, finishRound, spawnNode]);

  const handleCatchNode = (node: GameNode) => {
    if (phaseRef.current !== "playing") return;

    const timerId = nodeTimeoutsRef.current.get(node.id);
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
      nodeTimeoutsRef.current.delete(node.id);
    }
    setNodes((prev) => prev.filter((item) => item.id !== node.id));

    let popText = "";

    if (node.kind === "error") {
      const nextScore = Math.max(0, scoreRef.current - 15);
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCombo(0);
      setErrorHits((prev) => prev + 1);
      popText = "-15";
      setArenaFlash("error");
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }
      flashTimeoutRef.current = window.setTimeout(() => {
        setArenaFlash("none");
      }, 220);
    } else {
      const basePoints = node.kind === "bonus" ? 25 : 10;
      const nextCombo = combo + 1;
      const nextMultiplier = computeMultiplier(nextCombo);
      const earned = basePoints * nextMultiplier;
      const nextScore = scoreRef.current + earned;
      scoreRef.current = nextScore;
      setScore(nextScore);
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setHits((prev) => prev + 1);
      popText = `+${earned}`;
    }

    const popId = nextIdRef.current++;
    setPops((prev) => [
      ...prev.slice(-6),
      { id: popId, x: node.x, y: node.y, text: popText, kind: node.kind },
    ]);
    const popTimer = window.setTimeout(() => {
      popTimeoutsRef.current.delete(popId);
      setPops((prev) => prev.filter((item) => item.id !== popId));
    }, 520);
    popTimeoutsRef.current.set(popId, popTimer);
  };

  const handleResetBest = () => {
    setBestScore(0);
    setIsNewBest(false);
    writeStoredBest(0);
  };

  const multiplier = computeMultiplier(combo);
  const totalClicks = hits + errorHits;
  const accuracy =
    totalClicks > 0 ? Math.round((hits / totalClicks) * 100) : 100;
  const progressRatio = Math.max(0, Math.min(1, timeLeft / ROUND_SECONDS));

  return (
    <section className="border-border-subtle bg-surface/85 flex h-full flex-col gap-5 rounded-2xl border p-5 backdrop-blur-sm sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1.5">
          <span className="text-gold-text inline-flex items-center gap-1.5 font-sans text-xs font-semibold tracking-wide">
            <Gamepad2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("eyebrow")}</span>
          </span>
          <h2 className="font-display text-foreground text-xl font-bold tracking-[-0.025em] sm:text-2xl">
            {t("title")}
          </h2>
          <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed">
            {t("description")}
          </p>
        </div>

        {/* Legend Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 font-sans text-[11px] font-medium text-blue-700 dark:text-blue-300">
            <Zap className="h-3 w-3" aria-hidden="true" />
            {t("legendSignal")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4A64A]/45 bg-[#D4A64A]/12 px-2.5 py-1 font-sans text-[11px] font-medium text-amber-800 dark:text-amber-200">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            {t("legendBonus")}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-sans text-[11px] font-medium text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
            {t("legendError")}
          </span>
        </div>
      </div>

      {/* Live HUD */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="border-border-subtle bg-canvas/75 rounded-xl border px-3.5 py-2.5">
          <span className="text-muted block font-sans text-[11px] font-medium">
            {t("score")}
          </span>
          <span className="font-display text-foreground text-xl font-semibold tabular-nums tracking-tight">
            {score}
          </span>
        </div>

        <div className="border-border-subtle bg-canvas/75 rounded-xl border px-3.5 py-2.5">
          <span className="text-muted block font-sans text-[11px] font-medium">
            {t("combo")}
          </span>
          <span
            className={cn(
              "font-display text-xl font-semibold tabular-nums tracking-tight",
              multiplier >= 3
                ? "text-gold-text"
                : multiplier === 2
                  ? "text-blue-600 dark:text-blue-300"
                  : "text-foreground"
            )}
          >
            {multiplier}x
            <span className="text-muted ml-1.5 font-sans text-xs font-medium">
              ({combo})
            </span>
          </span>
        </div>

        <div className="border-border-subtle bg-canvas/75 rounded-xl border px-3.5 py-2.5">
          <span className="text-muted block font-sans text-[11px] font-medium">
            {t("time")}
          </span>
          <span
            className={cn(
              "font-display text-xl font-semibold tabular-nums tracking-tight",
              phase === "playing" && timeLeft <= 5
                ? "text-rose-600 dark:text-rose-300"
                : "text-foreground"
            )}
          >
            {timeLeft}s
          </span>
        </div>

        <div className="border-border-subtle bg-canvas/75 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5">
          <div>
            <span className="text-muted block font-sans text-[11px] font-medium">
              {t("best")}
            </span>
            <span className="font-display text-gold-text inline-flex items-center gap-1 text-xl font-semibold tabular-nums tracking-tight">
              <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
              {bestScore}
            </span>
          </div>
          {bestScore > 0 && phase !== "playing" && (
            <button
              type="button"
              onClick={handleResetBest}
              title={t("resetBest")}
              aria-label={t("resetBest")}
              className="text-muted hover:text-foreground focus-visible:ring-gold-bright cursor-pointer rounded-full p-1.5 transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Countdown Bar (GPU transform scaleX) */}
      <div
        aria-hidden="true"
        className="bg-border-subtle relative h-1.5 w-full overflow-hidden rounded-full"
      >
        <div
          className={cn(
            "h-full w-full origin-left rounded-full transition-transform duration-300 ease-linear will-change-transform",
            timeLeft <= 5 && phase === "playing"
              ? "bg-gradient-to-r from-rose-500 to-amber-500"
              : "from-blue-mid via-blue-end to-gold-bright bg-gradient-to-r"
          )}
          style={{ transform: `scaleX(${progressRatio.toFixed(4)})` }}
        />
      </div>

      {/* Play Arena */}
      <div
        role="region"
        aria-label={t("arenaAriaLabel")}
        className={cn(
          "bg-canvas/90 bg-micro-dot-matrix relative h-[320px] w-full touch-manipulation overflow-hidden rounded-2xl border transition-[border-color,box-shadow] duration-200 select-none sm:h-[360px]",
          arenaFlash === "error"
            ? "border-rose-500/75 shadow-[inset_0_0_32px_rgba(244,63,94,0.22)]"
            : "border-border-strong"
        )}
      >
        {/* Idle Overlay */}
        {phase === "idle" && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-6 text-center">
            <span className="border-gold-core/45 bg-surface gold-glow flex h-14 w-14 items-center justify-center rounded-2xl border">
              <Gamepad2
                className="text-gold-text h-7 w-7"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>
            <div className="space-y-1.5">
              <p className="font-display text-foreground text-lg font-bold tracking-[-0.02em] sm:text-xl">
                {t("idleTitle")}
              </p>
              <p className="text-muted max-w-md font-sans text-xs leading-relaxed sm:text-sm">
                {t("idleHint")}
              </p>
            </div>
            <button
              type="button"
              onClick={startRound}
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 font-sans text-xs font-semibold hover:scale-[1.03] focus-visible:ring-2 focus-visible:outline-none sm:text-sm"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>{t("startCta")}</span>
            </button>
            {reducedMotion && (
              <p className="text-muted font-sans text-[11px]">
                {t("reducedMotionHint")}
              </p>
            )}
          </div>
        )}

        {/* Active Playing Nodes */}
        {phase === "playing" && (
          <>
            <AnimatePresence>
              {nodes.map((node) => (
                <motion.button
                  key={node.id}
                  type="button"
                  aria-label={
                    node.kind === "bonus"
                      ? t("legendBonus")
                      : node.kind === "error"
                        ? t("legendError")
                        : t("legendSignal")
                  }
                  onPointerDown={(event) => {
                    event.preventDefault();
                    handleCatchNode(node);
                  }}
                  onClick={(event) => {
                    // Handle keyboard activation (Enter/Space) when pointerDown didn't fire
                    if (event.detail === 0) {
                      handleCatchNode(node);
                    }
                  }}
                  initial={
                    reducedMotion
                      ? { opacity: 1, scale: 1 }
                      : { opacity: 0, scale: 0.35 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.55 }
                  }
                  transition={
                    reducedMotion ? { duration: 0 } : motionSprings.snappy
                  }
                  whileTap={reducedMotion ? undefined : { scale: 0.85 }}
                  className={cn(
                    "focus-visible:ring-gold-bright absolute flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 cursor-pointer touch-manipulation items-center justify-center rounded-full border-2 backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none sm:h-14 sm:w-14",
                    NODE_STYLE[node.kind]
                  )}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                  }}
                >
                  {node.kind === "bonus" ? (
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  ) : node.kind === "error" ? (
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Zap className="h-5 w-5" aria-hidden="true" />
                  )}
                </motion.button>
              ))}
            </AnimatePresence>

            {/* Floating Score Popups */}
            <AnimatePresence>
              {pops.map((pop) => (
                <motion.span
                  key={pop.id}
                  aria-hidden="true"
                  initial={
                    reducedMotion
                      ? { opacity: 1, y: 0 }
                      : { opacity: 1, y: 0, scale: 0.9 }
                  }
                  animate={
                    reducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -28, scale: 1.12 }
                  }
                  transition={{ duration: reducedMotion ? 0.15 : 0.48 }}
                  className={cn(
                    "font-display pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-base font-bold tabular-nums tracking-tight",
                    POP_STYLE[pop.kind]
                  )}
                  style={{
                    left: `${pop.x}%`,
                    top: `${pop.y}%`,
                  }}
                >
                  {pop.text}
                </motion.span>
              ))}
            </AnimatePresence>
          </>
        )}

        {/* Finished Summary Overlay */}
        {phase === "finished" && (
          <div className="flex h-full flex-col items-center justify-center gap-5 px-6 text-center">
            <div className="space-y-2">
              {isNewBest && (
                <span className="border-gold-core/45 bg-gold-core/15 text-gold-text inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-[11px] font-semibold">
                  <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("newBest")}
                </span>
              )}
              <p className="font-display text-foreground text-2xl font-bold tracking-[-0.025em] sm:text-3xl">
                {t("timeUpTitle")} ·{" "}
                <span className="text-gold-text tabular-nums">{score}</span>
              </p>
              <p className="text-muted max-w-md font-sans text-xs leading-relaxed sm:text-sm">
                {t("timeUpSub")}
              </p>
            </div>

            <div className="grid w-full max-w-sm grid-cols-3 gap-2.5">
              <div className="border-border-subtle bg-surface/85 rounded-xl border p-2.5">
                <span className="text-muted block font-sans text-[10px] font-medium">
                  {t("hits")}
                </span>
                <span className="font-display text-foreground text-lg font-semibold tabular-nums tracking-tight">
                  {hits}
                </span>
              </div>
              <div className="border-border-subtle bg-surface/85 rounded-xl border p-2.5">
                <span className="text-muted block font-sans text-[10px] font-medium">
                  {t("accuracy")}
                </span>
                <span className="font-display text-foreground text-lg font-semibold tabular-nums tracking-tight">
                  {accuracy}%
                </span>
              </div>
              <div className="border-border-subtle bg-surface/85 rounded-xl border p-2.5">
                <span className="text-muted block font-sans text-[10px] font-medium">
                  {t("maxCombo")}
                </span>
                <span className="font-display text-gold-text text-lg font-semibold tabular-nums tracking-tight">
                  {maxCombo}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={startRound}
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-11 cursor-pointer items-center gap-2 rounded-full px-6 font-sans text-xs font-semibold hover:scale-[1.03] focus-visible:ring-2 focus-visible:outline-none sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>{t("playAgain")}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
