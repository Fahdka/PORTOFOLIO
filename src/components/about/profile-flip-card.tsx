"use client";

import { useState } from "react";
import Image from "next/image";
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  FileText,
  GraduationCap,
  Landmark,
  MapPin,
  RotateCw,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { SmartLink } from "@/components/layout/smart-link";
import { dispatchExperienceTab } from "@/lib/experience-tab";
import { useSmartNavigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";

type ProfileFlipCardProps = {
  ownerName: string;
  monogram: string;
  profileImage: string | null;
  role: string;
  location: string;
  bioSummary: string;
};

const FRONT_PILLS = [
  { label: "Next.js", tone: "sapphire" },
  { label: "TypeScript", tone: "sapphire" },
  { label: "React", tone: "sapphire" },
  { label: "Node.js", tone: "sapphire" },
  { label: "PostgreSQL", tone: "gold" },
  { label: "GraphQL", tone: "gold" },
  { label: "Supabase", tone: "gold" },
] as const;

const BACK_PILLS = [
  { label: "Linux VPS", tone: "sapphire" },
  { label: "NGINX", tone: "sapphire" },
  { label: "REST / GraphQL", tone: "sapphire" },
  { label: "Supabase", tone: "gold" },
  { label: "PM2", tone: "gold" },
  { label: "SSL/TLS", tone: "gold" },
] as const;

const PILL_CLASS = {
  sapphire:
    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  gold: "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
} as const;

const FLIP_SPRING = {
  type: "spring" as const,
  stiffness: 200,
  damping: 24,
  mass: 0.9,
};

export function ProfileFlipCard({
  ownerName,
  monogram,
  profileImage,
  role,
  location,
  bioSummary,
}: ProfileFlipCardProps) {
  const t = useTranslations("About.flipCard");
  const reducedMotion = Boolean(useReducedMotion());
  const { navigate } = useSmartNavigation();
  const [isFlipped, setIsFlipped] = useState(false);

  const handleProofJump = (tab: "education" | "work") => {
    dispatchExperienceTab(tab);
    navigate("/#experience");
  };

  const frontFace = (
    <div
      className="border-border-strong bg-surface/95 flex h-full flex-col justify-between gap-4 rounded-3xl border p-5 text-left backdrop-blur-md sm:p-6"
      style={{ boxShadow: "var(--shadow-pill)" }}
    >
      <div className="space-y-4">
        {/* Header: Left-aligned avatar + identity */}
        <div className="flex items-center gap-4">
          {profileImage ? (
            <div className="border-gold-core/45 bg-canvas relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border sm:h-[76px] sm:w-[76px]">
              <Image
                src={profileImage}
                alt={ownerName}
                fill
                sizes="76px"
                className="object-cover"
              />
            </div>
          ) : (
            <div className="border-gold-core/45 bg-canvas gold-glow font-display text-foreground flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border text-2xl font-extrabold tracking-tight sm:h-[76px] sm:w-[76px] sm:text-3xl">
              {monogram}
            </div>
          )}

          <div className="min-w-0 space-y-1 text-left">
            <h3 className="font-display text-ink text-lg font-extrabold tracking-[-0.025em] sm:text-xl">
              {ownerName}
            </h3>
            <p className="text-gold-text font-sans text-xs font-semibold tracking-wide uppercase">
              {role}
            </p>
            <p className="text-muted flex items-center gap-1.5 font-sans text-xs">
              <MapPin
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="truncate">{location}</span>
            </p>
          </div>
        </div>

        {/* Single Editorial Lead Sentence with Sapphire Accent */}
        <p className="text-ink text-left font-sans text-sm leading-relaxed sm:text-[15px]">
          {t("leadPrefix")}{" "}
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            {t("leadAccent")}
          </span>
        </p>

        {/* 3 Actionable Proof Rows */}
        <div className="space-y-2">
          <SmartLink
            href="/projects/yng-apparel-studio-os"
            data-cursor="pointer"
            className="border-border-subtle bg-canvas/75 hover:border-gold-core/45 hover:bg-surface-elevated/70 group focus-visible:ring-gold-bright tactile-press flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-ink truncate font-sans text-xs sm:text-[13px]">
                <strong className="font-display font-semibold tabular-nums tracking-tight">
                  {t("proofTestsLabel")}
                </strong>
                <span className="text-muted"> · {t("proofTestsSub")}</span>
              </span>
            </span>
            <ArrowUpRight
              className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </SmartLink>

          <button
            type="button"
            onClick={() => handleProofJump("education")}
            data-cursor="pointer"
            className="border-border-subtle bg-canvas/75 hover:border-gold-core/45 hover:bg-surface-elevated/70 group focus-visible:ring-gold-bright tactile-press flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <GraduationCap
                className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-ink truncate font-sans text-xs sm:text-[13px]">
                <strong className="font-semibold">{t("proofEduLabel")}</strong>
                <span className="text-muted"> · {t("proofEduSub")}</span>
              </span>
            </span>
            <ArrowUpRight
              className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => handleProofJump("work")}
            data-cursor="pointer"
            className="border-border-subtle bg-canvas/75 hover:border-gold-core/45 hover:bg-surface-elevated/70 group focus-visible:ring-gold-bright tactile-press flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:outline-none"
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <Briefcase
                className="text-gold-text h-4 w-4 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="text-ink truncate font-sans text-xs sm:text-[13px]">
                <strong className="font-semibold">{t("proofWorkLabel")}</strong>
                <span className="text-muted"> · {t("proofWorkSub")}</span>
              </span>
            </span>
            <ArrowUpRight
              className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Dual-Accent Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5">
          {FRONT_PILLS.map((pill) => (
            <span
              key={pill.label}
              className={cn(
                "rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium",
                PILL_CLASS[pill.tone]
              )}
            >
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      {/* Flip Trigger */}
      <button
        type="button"
        onClick={() => setIsFlipped(true)}
        aria-expanded={isFlipped}
        aria-pressed={isFlipped}
        data-cursor="pointer"
        className="border-border-strong bg-canvas/85 text-ink hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 font-sans text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:outline-none sm:text-[13px]"
      >
        <span>{t("flipToBack")}</span>
        <RotateCw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );

  const backFace = (
    <div
      className="border-border-strong bg-surface/95 flex h-full flex-col justify-between gap-4 rounded-3xl border p-5 text-left backdrop-blur-md sm:p-6"
      style={{ boxShadow: "var(--shadow-pill)" }}
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="border-gold-core/35 bg-gold-core/10 text-gold-text inline-flex items-center rounded-full border px-3 py-1 font-sans text-[11px] font-semibold tracking-wide uppercase">
            {t("backEyebrow")}
          </span>
          <p className="text-muted flex items-center gap-1.5 font-sans text-[11px] font-semibold tracking-wide uppercase">
            <FileText
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span>{t("summaryLabel")}</span>
          </p>
        </div>

        {/* Verified Bio Paragraph */}
        <p className="text-ink/90 text-left font-sans text-[13px] leading-relaxed sm:text-sm">
          {bioSummary}
        </p>

        {/* 3 Verified Background Rows */}
        <div className="border-border-subtle divide-border-subtle divide-y border-y">
          <div className="flex items-start gap-3 py-2">
            <GraduationCap
              className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-0.5">
              <p className="text-ink font-sans text-xs font-semibold sm:text-[13px]">
                {t("eduSmkTitle")}
              </p>
              <p className="text-muted font-display text-xs font-medium tabular-nums tracking-tight">
                {t("eduSmkSub")}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 py-2">
            <Landmark
              className="mt-0.5 h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-0.5">
              <p className="text-ink font-sans text-xs font-semibold sm:text-[13px]">
                {t("eduUibTitle")}
              </p>
              <p className="text-muted font-sans text-xs">{t("eduUibSub")}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 py-2">
            <Briefcase
              className="text-gold-text mt-0.5 h-4 w-4 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <div className="min-w-0 space-y-0.5">
              <p className="text-ink font-sans text-xs font-semibold sm:text-[13px]">
                {t("workKiensTitle")}
              </p>
              <p className="text-muted font-display text-xs font-medium tabular-nums tracking-tight">
                {t("workKiensSub")}
              </p>
            </div>
          </div>
        </div>

        {/* Tools / Infrastructure Dual-Accent Pills */}
        <div className="flex flex-wrap gap-1.5">
          {BACK_PILLS.map((pill) => (
            <span
              key={pill.label}
              className={cn(
                "rounded-full border px-2.5 py-1 font-sans text-[11px] font-medium",
                PILL_CLASS[pill.tone]
              )}
            >
              {pill.label}
            </span>
          ))}
        </div>
      </div>

      {/* Flip Back Trigger */}
      <button
        type="button"
        onClick={() => setIsFlipped(false)}
        aria-expanded={isFlipped}
        aria-pressed={isFlipped}
        data-cursor="pointer"
        className="border-border-strong bg-canvas/85 text-ink hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 font-sans text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:outline-none sm:text-[13px]"
      >
        <span>{t("flipToFront")}</span>
        <RotateCw className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );

  if (reducedMotion) {
    return (
      <div className="w-full">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={isFlipped ? "back" : "front"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {isFlipped ? backFace : frontFace}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="w-full" style={{ perspective: "1200px" }}>
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={FLIP_SPRING}
        className="grid w-full grid-cols-1 grid-rows-1 will-change-transform [transform-style:preserve-3d]"
      >
        {/* Front Face */}
        <div
          aria-hidden={isFlipped}
          inert={isFlipped}
          className={cn(
            "col-start-1 row-start-1 [backface-visibility:hidden]",
            isFlipped && "pointer-events-none"
          )}
        >
          {frontFace}
        </div>

        {/* Back Face */}
        <div
          aria-hidden={!isFlipped}
          inert={!isFlipped}
          className={cn(
            "col-start-1 row-start-1 [backface-visibility:hidden] [transform:rotateY(180deg)]",
            !isFlipped && "pointer-events-none"
          )}
        >
          {backFace}
        </div>
      </motion.div>
    </div>
  );
}
