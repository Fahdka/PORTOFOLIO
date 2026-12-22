"use client";

import { Lock } from "lucide-react";
import { useCvModal } from "@/components/cv/cv-modal-context";
import { cn } from "@/lib/utils";

type RequestCvButtonProps = {
  label: string;
  variant?: "hero" | "card";
  className?: string;
};

export function RequestCvButton({
  label,
  variant = "hero",
  className,
}: RequestCvButtonProps) {
  const { openCvModal } = useCvModal();

  if (variant === "card") {
    return (
      <button
        type="button"
        onClick={openCvModal}
        data-cursor="pointer"
        className={cn(
          "border-gold-core/50 bg-gold-core/10 text-gold-text hover:border-gold-bright hover:bg-gold-core/18 focus-visible:ring-gold-bright tactile-press inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none",
          className
        )}
      >
        <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={openCvModal}
      data-cursor="pointer"
      className={cn(
        "border-border-strong bg-surface/75 text-foreground hover:border-gold-core/55 hover:text-gold-text focus-visible:ring-gold-bright tactile-press inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 font-sans text-xs font-medium backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none sm:h-11 sm:w-auto",
        className
      )}
    >
      <Lock className="text-gold-text h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
