"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type CopyCodeButtonProps = {
  code: string;
};

export function CopyCodeButton({ code }: CopyCodeButtonProps) {
  const t = useTranslations("Blog");
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 2500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-live="polite"
      aria-label={status === "copied" ? t("copiedCode") : t("copyCode")}
      data-cursor="pointer"
      className={cn(
        "border-border-subtle bg-canvas/80 hover:border-gold-core/50 focus-visible:ring-gold-bright inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border px-2.5 font-mono text-[11px] font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
        status === "copied"
          ? "border-emerald-500/45 text-emerald-600 dark:text-emerald-400"
          : status === "error"
            ? "border-rose-500/45 text-rose-600 dark:text-rose-400"
            : "text-muted hover:text-foreground"
      )}
    >
      {status === "copied" ? (
        <Check className="h-3 w-3" aria-hidden="true" />
      ) : (
        <Copy className="h-3 w-3" aria-hidden="true" />
      )}
      <span>
        {status === "copied"
          ? t("copiedCode")
          : status === "error"
            ? t("copyError")
            : t("copyCode")}
      </span>
    </button>
  );
}
