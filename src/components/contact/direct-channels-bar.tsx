"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { Magnetic } from "@/components/ui/magnetic";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import type { SocialLink } from "@/types/portfolio";

type DirectChannelsBarProps = {
  locale: AppLocale;
  showWhatsapp: boolean;
  showPublicEmail: boolean;
  emailLocal?: string;
  emailDomain?: string;
  socialLinks: readonly SocialLink[];
};

type ChannelKey = "whatsapp" | "email" | "copy" | "github" | "linkedin" | "other";

// Assembled only inside click handlers to avoid exposing raw mailto: in static HTML
function assemblePublicEmail(local?: string, domain?: string): string {
  const localPart = local || ["fahdka", "06"].join(".");
  const domainPart = domain || ["gmail", "com"].join(".");
  return `${localPart}${String.fromCharCode(64)}${domainPart}`;
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      <path d="M9.6 8.8c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.8 4.2 3.8 2.1.8 2.5.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1-.1-.1-.3-.2-.6-.3s-1.4-.7-1.7-.8c-.2-.1-.4-.1-.6.1-.2.3-.6.8-.8 1-.1.2-.3.2-.6.1-.3-.2-1.2-.4-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.3 0-.5l-.7-1.7z" />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

const TOOLTIP_CLASS =
  "pointer-events-none absolute -top-10 left-1/2 hidden -translate-x-1/2 rounded-md border border-border-strong bg-surface px-2 py-1 font-sans text-[11px] font-medium whitespace-nowrap text-foreground opacity-0 shadow-md transition-all duration-150 group-hover:-translate-y-0.5 group-hover:opacity-100 group-focus-visible:opacity-100 can-hover:block";

const CHANNEL_BASE_CLASS =
  "group border-border-strong bg-canvas/85 focus-visible:ring-gold-bright relative flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border px-3.5 font-sans text-xs font-medium ring-2 ring-transparent transition-[transform,box-shadow,border-color,background-color,color,ring-color] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] active:scale-95 focus-visible:ring-2 focus-visible:outline-none can-hover:h-12 can-hover:w-12 can-hover:gap-0 can-hover:px-0 can-hover:hover:-translate-y-1";

const CHANNEL_HALO_CLASS: Record<ChannelKey, string> = {
  whatsapp:
    "text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/65 hover:bg-emerald-500/12 hover:ring-emerald-500/25 hover:shadow-[0_10px_28px_-4px_rgba(16,185,129,0.45)] active:ring-emerald-500/45",
  email:
    "text-blue-600 dark:text-blue-400 hover:border-blue-500/65 hover:bg-blue-500/12 hover:ring-blue-500/25 hover:shadow-[0_10px_28px_-4px_rgba(59,130,246,0.45)] active:ring-blue-500/45",
  copy:
    "text-gold-text hover:border-[#D4A64A]/70 hover:bg-[#D4A64A]/14 hover:ring-[#D4A64A]/25 hover:shadow-[0_10px_28px_-4px_rgba(212,166,74,0.45)] active:ring-[#D4A64A]/50",
  github:
    "text-foreground hover:border-slate-500/60 hover:bg-slate-900/[0.06] hover:ring-slate-400/25 hover:shadow-[0_10px_28px_-4px_rgba(15,23,42,0.28)] dark:hover:border-slate-200/60 dark:hover:bg-slate-200/12 dark:hover:ring-slate-200/25 dark:hover:shadow-[0_10px_28px_-4px_rgba(241,245,249,0.32)] active:ring-slate-400/45",
  linkedin:
    "text-sky-700 dark:text-sky-400 hover:border-[#0A66C2]/65 hover:bg-[#0A66C2]/12 hover:ring-[#0A66C2]/25 hover:shadow-[0_10px_28px_-4px_rgba(14,165,233,0.45)] active:ring-[#0A66C2]/45",
  other:
    "text-foreground hover:border-gold-core/60 hover:text-gold-text hover:ring-gold-core/25 hover:shadow-[0_10px_28px_-4px_rgba(212,166,74,0.35)]",
};

const ICON_SCALE_CLASS =
  "transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110";

export function DirectChannelsBar({
  locale,
  showWhatsapp,
  showPublicEmail,
  emailLocal,
  emailDomain,
  socialLinks,
}: DirectChannelsBarProps) {
  const t = useTranslations("Contact");
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle"
  );
  const [pulsingKey, setPulsingKey] = useState<string | null>(null);
  const pulseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  const triggerPulse = (key: string) => {
    setPulsingKey(key);
    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    pulseTimerRef.current = window.setTimeout(() => {
      setPulsingKey(null);
    }, 360);
  };

  const primarySocials = socialLinks.filter(
    (social) => social.priority === "primary"
  );
  const secondarySocials = socialLinks.filter(
    (social) => social.priority === "secondary"
  );

  const handleComposeEmail = () => {
    triggerPulse("email");
    const address = assemblePublicEmail(emailLocal, emailDomain);
    const scheme = ["mail", "to:"].join("");
    const anchor = document.createElement("a");
    anchor.href = `${scheme}${address}`;
    anchor.click();
  };

  const handleCopyEmail = async () => {
    triggerPulse("copy");
    try {
      const address = assemblePublicEmail(emailLocal, emailDomain);
      await navigator.clipboard.writeText(address);
      setCopyStatus("copied");
      window.setTimeout(() => setCopyStatus("idle"), 2400);
    } catch {
      setCopyStatus("error");
      window.setTimeout(() => setCopyStatus("idle"), 2800);
    }
  };

  return (
    <div className="border-border-subtle bg-surface/85 space-y-5 rounded-2xl border p-5 backdrop-blur-sm sm:p-6">
      <div className="space-y-1">
        <h3 className="font-display text-foreground text-base font-bold tracking-[-0.02em]">
          {t("directHeading")}
        </h3>
        <p className="text-muted font-sans text-xs">
          {t("directChannelsHint")}
        </p>
      </div>

      {/* Interactive Circular Icon Action Bar (Magnetic + Lift + Brand Halo) */}
      <div className="flex flex-wrap items-center gap-3">
        {showWhatsapp && (
          <Magnetic strength={0.28} maxPull={6}>
            <a
              href={`/api/contact/whatsapp?locale=${locale}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => triggerPulse("whatsapp")}
              aria-label={t("whatsappCta")}
              data-cursor="pointer"
              className={cn(
                CHANNEL_BASE_CLASS,
                CHANNEL_HALO_CLASS.whatsapp,
                pulsingKey === "whatsapp" && "ring-emerald-500/50 scale-95"
              )}
            >
              <WhatsAppIcon
                className={cn(
                  "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                  ICON_SCALE_CLASS
                )}
              />
              <span className="can-hover:hidden">{t("whatsappLabel")}</span>
              <span className={TOOLTIP_CLASS}>{t("whatsappLabel")}</span>
            </a>
          </Magnetic>
        )}

        {showPublicEmail && (
          <>
            <Magnetic strength={0.28} maxPull={6}>
              <button
                type="button"
                onClick={handleComposeEmail}
                aria-label={t("emailCompose")}
                data-cursor="pointer"
                className={cn(
                  CHANNEL_BASE_CLASS,
                  CHANNEL_HALO_CLASS.email,
                  pulsingKey === "email" && "ring-blue-500/50 scale-95"
                )}
              >
                <Mail
                  className={cn(
                    "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                    ICON_SCALE_CLASS
                  )}
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="can-hover:hidden">{t("emailCompose")}</span>
                <span className={TOOLTIP_CLASS}>{t("emailCompose")}</span>
              </button>
            </Magnetic>

            <Magnetic strength={0.28} maxPull={6}>
              <button
                type="button"
                onClick={() => {
                  void handleCopyEmail();
                }}
                aria-label={
                  copyStatus === "copied" ? t("emailCopied") : t("copyEmail")
                }
                data-cursor="pointer"
                className={cn(
                  CHANNEL_BASE_CLASS,
                  copyStatus === "copied"
                    ? "border-emerald-500/65 bg-emerald-500/12 text-emerald-600 ring-emerald-500/30 shadow-[0_10px_28px_-4px_rgba(16,185,129,0.4)] dark:text-emerald-400"
                    : CHANNEL_HALO_CLASS.copy,
                  pulsingKey === "copy" && "ring-[#D4A64A]/55 scale-95"
                )}
              >
                {copyStatus === "copied" ? (
                  <Check
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 text-emerald-500 can-hover:h-5 can-hover:w-5",
                      ICON_SCALE_CLASS
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                ) : (
                  <Copy
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                      ICON_SCALE_CLASS
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span className="can-hover:hidden">
                  {copyStatus === "copied"
                    ? t("copiedShort")
                    : t("copyEmailShort")}
                </span>
                <span className={TOOLTIP_CLASS}>
                  {copyStatus === "copied"
                    ? t("copiedShort")
                    : t("copyEmailShort")}
                </span>
              </button>
            </Magnetic>
          </>
        )}

        {primarySocials.map((social) => {
          const isGitHub = social.platform === "github";
          const isLinkedIn = social.platform === "linkedin";
          const channelKey: ChannelKey = isGitHub
            ? "github"
            : isLinkedIn
              ? "linkedin"
              : "other";

          return (
            <Magnetic key={social.platform} strength={0.28} maxPull={6}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => triggerPulse(social.platform)}
                aria-label={`${social.label} (${social.handle})`}
                data-cursor="pointer"
                className={cn(
                  CHANNEL_BASE_CLASS,
                  CHANNEL_HALO_CLASS[channelKey],
                  pulsingKey === social.platform && "scale-95 ring-current/45"
                )}
              >
                {isGitHub ? (
                  <GitHubIcon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                      ICON_SCALE_CLASS
                    )}
                  />
                ) : isLinkedIn ? (
                  <LinkedInIcon
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                      ICON_SCALE_CLASS
                    )}
                  />
                ) : (
                  <ArrowUpRight
                    className={cn(
                      "h-4.5 w-4.5 shrink-0 can-hover:h-5 can-hover:w-5",
                      ICON_SCALE_CLASS
                    )}
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                <span className="can-hover:hidden">{social.label}</span>
                <span className={TOOLTIP_CLASS}>{social.label}</span>
              </a>
            </Magnetic>
          );
        })}
      </div>

      {/* Live Clipboard Feedback */}
      <div aria-live="polite" className="min-h-[1rem]">
        {copyStatus === "copied" && (
          <p className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-emerald-600 dark:text-emerald-400">
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("emailCopied")}</span>
          </p>
        )}
        {copyStatus === "error" && (
          <p className="font-sans text-xs text-rose-500">
            {t("emailCopyError")}
          </p>
        )}
      </div>

      {/* Minimal Secondary Links */}
      {secondarySocials.length > 0 && (
        <div className="border-border-subtle flex flex-wrap items-center gap-3 border-t pt-4">
          {secondarySocials.map((social) => (
            <a
              key={social.platform}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="pointer"
              className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-1 rounded-full font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{social.label}</span>
              <span className="text-muted/80">({social.handle})</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
