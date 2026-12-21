"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

type CopyEmailButtonProps = {
  emailLocal?: string;
  emailDomain?: string;
};

// Assembled only in the browser click handler to avoid exposing raw mailto: in static HTML
function assemblePublicEmail(local?: string, domain?: string): string {
  const localPart = local || ["fahdka", "06"].join(".");
  const domainPart = domain || ["gmail", "com"].join(".");
  return `${localPart}${String.fromCharCode(64)}${domainPart}`;
}

export function CopyEmailButton({
  emailLocal,
  emailDomain,
}: CopyEmailButtonProps = {}) {
  const t = useTranslations("Contact");
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  const handleCopy = async () => {
    try {
      const address = assemblePublicEmail(emailLocal, emailDomain);
      await navigator.clipboard.writeText(address);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2600);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 3000);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      data-cursor="pointer"
      className="group border-border-strong bg-canvas/75 hover:border-gold-core/50 focus-visible:ring-gold-bright flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-colors focus-visible:ring-2 focus-visible:outline-none"
    >
      <div className="flex items-center gap-3">
        <span className="border-gold-core/35 bg-gold-core/10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          {status === "copied" ? (
            <Check className="h-4 w-4 text-emerald-500" aria-hidden="true" />
          ) : (
            <Mail className="text-gold-text h-4 w-4" aria-hidden="true" />
          )}
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-foreground text-sm font-semibold">
            {status === "copied"
              ? t("emailCopied")
              : status === "error"
                ? t("emailCopyError")
                : t("copyEmail")}
          </span>
          <span className="text-muted mt-1 font-mono text-[11px]">
            {status === "copied" ? "✓ Clipboard" : "Click to copy safely"}
          </span>
        </div>
      </div>

      <Copy
        className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-colors"
        aria-hidden="true"
      />
    </button>
  );
}
