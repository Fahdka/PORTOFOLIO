"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Script from "next/script";
import { useHydrated, useTheme } from "@wrksz/themes/client";
import { useLenis } from "lenis/react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Lock,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { AppLocale } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import "@/types/turnstile";

type CvPurpose =
  | "recruitment"
  | "project"
  | "internship_scholarship"
  | "other";

type CvLanguage = "EN" | "ID";

type CvFieldErrorKey =
  | "nameMin"
  | "nameMax"
  | "emailInvalid"
  | "orgMin"
  | "orgMax";

type CvResponseMessageKey =
  | "successSent"
  | "validationError"
  | "turnstileFailed"
  | "rateLimited"
  | "devNotConfigured"
  | "serviceUnavailable"
  | "sendFailed";

interface CvApiResponse {
  ok: boolean;
  messageKey?: CvResponseMessageKey;
  retryAfterSeconds?: number;
  fieldErrors?: Partial<Record<"name" | "email" | "organization", CvFieldErrorKey>>;
}

const PURPOSES: readonly CvPurpose[] = [
  "recruitment",
  "project",
  "internship_scholarship",
  "other",
];

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

type RequestCvModalProps = {
  onClose: () => void;
};

export function RequestCvModal({ onClose }: RequestCvModalProps) {
  const t = useTranslations("CvModal");
  const locale = useLocale() as AppLocale;
  const lenis = useLenis();
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();

  const dialogRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const turnstileSlotRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [purpose, setPurpose] = useState<CvPurpose>("recruitment");
  const [cvLanguage, setCvLanguage] = useState<CvLanguage>(
    locale === "id" ? "ID" : "EN"
  );
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileScriptReady, setTurnstileScriptReady] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.turnstile) : false
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [messageKey, setMessageKey] = useState<CvResponseMessageKey | null>(
    null
  );
  const [retryAfterSeconds, setRetryAfterSeconds] = useState<number | null>(
    null
  );
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"name" | "email" | "organization", CvFieldErrorKey>>
  >({});

  // Dedicated Lenis & body scroll lock matching CommandPaletteDialog
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start();
    };
  }, [lenis]);

  // Focus management, Tab trap & Escape key handler
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const rafId = window.requestAnimationFrame(() => {
      nameInputRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => el.offsetParent !== null);

      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  // Explicit Turnstile widget render synced with theme & locale
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileScriptReady || status === "success") {
      return;
    }

    const slot = turnstileSlotRef.current;
    const api = window.turnstile;
    if (!slot || !api) return;

    if (widgetIdRef.current) {
      api.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    }

    const widgetId = api.render(slot, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: hydrated ? (resolvedTheme === "light" ? "light" : "dark") : "auto",
      language: locale,
      callback: (token) => setTurnstileToken(token),
      "expired-callback": () => setTurnstileToken(""),
      "error-callback": () => setTurnstileToken(""),
    });
    widgetIdRef.current = widgetId;

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = null;
    };
  }, [hydrated, locale, resolvedTheme, status, turnstileScriptReady]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setIsSubmitting(true);
    setStatus("idle");
    setMessageKey(null);
    setRetryAfterSeconds(null);
    setFieldErrors({});

    try {
      const response = await fetch("/api/cv-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organization,
          purpose,
          cvLanguage,
          locale,
          website,
          turnstileToken,
        }),
      });

      const data = (await response.json()) as CvApiResponse;

      if (response.ok && data.ok) {
        setStatus("success");
        setMessageKey(data.messageKey ?? "successSent");
        return;
      }

      setStatus("error");
      if (response.status === 429 || data.messageKey === "rateLimited") {
        const headerRetry = Number(response.headers.get("Retry-After") ?? "0");
        const resolvedRetry =
          typeof data.retryAfterSeconds === "number" && data.retryAfterSeconds > 0
            ? data.retryAfterSeconds
            : Number.isFinite(headerRetry) && headerRetry > 0
              ? headerRetry
              : 900;
        setRetryAfterSeconds(resolvedRetry);
        setMessageKey("rateLimited");
      } else {
        setMessageKey(data.messageKey ?? "sendFailed");
      }
      if (data.fieldErrors) {
        setFieldErrors(data.fieldErrors);
      }

      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
        setTurnstileToken("");
      }
    } catch {
      setStatus("error");
      setMessageKey("sendFailed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-cv-modal-title"
      aria-describedby="request-cv-modal-description"
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-center justify-center overscroll-contain bg-black/65 p-4 backdrop-blur-sm sm:p-6"
    >
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={() => setTurnstileScriptReady(true)}
        />
      )}

      {/* Backdrop close target */}
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />

      {/* Modal Panel */}
      <div
        ref={dialogRef}
        data-lenis-prevent
        className="border-border-strong bg-surface/95 relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border shadow-2xl backdrop-blur-xl"
      >
        {/* Header */}
        <div className="border-border-subtle flex items-start justify-between gap-4 border-b p-5 sm:p-6">
          <div className="space-y-2">
            <span className="border-gold-core/40 bg-gold-core/10 text-gold-text inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-sans text-[11px] font-semibold">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              <span>{t("badge")}</span>
            </span>
            <h2
              id="request-cv-modal-title"
              className="font-display text-foreground text-xl font-bold tracking-[-0.025em] sm:text-2xl"
            >
              {t("title")}
            </h2>
            <p
              id="request-cv-modal-description"
              className="text-muted font-sans text-xs leading-relaxed sm:text-sm"
            >
              {t("description")}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="border-border-subtle bg-canvas text-foreground hover:border-gold-core/50 tactile-press focus-visible:ring-gold-bright flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border focus-visible:ring-2 focus-visible:outline-none"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6">
          {status === "success" ? (
            <div className="space-y-5 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/10">
                <CheckCircle2
                  className="h-6 w-6 text-emerald-500"
                  aria-hidden="true"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-foreground text-lg font-bold tracking-[-0.02em]">
                  {t("successTitle")}
                </h3>
                <p className="text-muted mx-auto max-w-sm font-sans text-sm leading-relaxed">
                  {t("successBody")}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center justify-center rounded-full px-6 font-sans text-sm font-semibold focus-visible:ring-2 focus-visible:outline-none"
              >
                {t("done")}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {/* Honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="cv-request-website">Website</label>
                <input
                  id="cv-request-website"
                  name="website"
                  type="text"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="cv-name"
                    className="text-foreground/90 font-sans text-xs font-medium"
                  >
                    {t("nameLabel")}
                  </label>
                  <input
                    ref={nameInputRef}
                    id="cv-name"
                    name="name"
                    type="text"
                    required
                    maxLength={100}
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={t("namePlaceholder")}
                    aria-invalid={Boolean(fieldErrors.name)}
                    className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  />
                  {fieldErrors.name && (
                    <p className="font-sans text-xs text-rose-500">
                      {t(`errors.${fieldErrors.name}`)}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="cv-email"
                    className="text-foreground/90 font-sans text-xs font-medium"
                  >
                    {t("emailLabel")}
                  </label>
                  <input
                    id="cv-email"
                    name="email"
                    type="email"
                    required
                    maxLength={160}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={t("emailPlaceholder")}
                    aria-invalid={Boolean(fieldErrors.email)}
                    className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  />
                  {fieldErrors.email && (
                    <p className="font-sans text-xs text-rose-500">
                      {t(`errors.${fieldErrors.email}`)}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cv-organization"
                  className="text-foreground/90 font-sans text-xs font-medium"
                >
                  {t("orgLabel")}
                </label>
                <input
                  id="cv-organization"
                  name="organization"
                  type="text"
                  required
                  maxLength={120}
                  autoComplete="organization"
                  value={organization}
                  onChange={(event) => setOrganization(event.target.value)}
                  placeholder={t("orgPlaceholder")}
                  aria-invalid={Boolean(fieldErrors.organization)}
                  className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                />
                {fieldErrors.organization && (
                  <p className="font-sans text-xs text-rose-500">
                    {t(`errors.${fieldErrors.organization}`)}
                  </p>
                )}
              </div>

              {/* Purpose Selector Pills */}
              <div className="space-y-2">
                <span
                  id="cv-purpose-label"
                  className="text-foreground/90 block font-sans text-xs font-medium"
                >
                  {t("purposeLabel")}
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="cv-purpose-label"
                  className="flex flex-wrap gap-2"
                >
                  {PURPOSES.map((option) => {
                    const isSelected = purpose === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setPurpose(option)}
                        className={cn(
                          "tactile-press focus-visible:ring-gold-bright inline-flex min-h-[36px] cursor-pointer items-center rounded-full border px-3 py-1.5 font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none",
                          isSelected
                            ? "border-gold-core/65 bg-gold-core/15 text-gold-text font-semibold"
                            : "border-border-strong bg-canvas/75 text-muted hover:border-gold-core/40 hover:text-foreground"
                        )}
                      >
                        {t(`purposes.${option}`)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CV Language Pill Toggle */}
              <div className="space-y-2">
                <span
                  id="cv-lang-label"
                  className="text-foreground/90 block font-sans text-xs font-medium"
                >
                  {t("cvLangLabel")}
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="cv-lang-label"
                  className="grid grid-cols-2 gap-2"
                >
                  {(["EN", "ID"] as const).map((lang) => {
                    const isSelected = cvLanguage === lang;
                    return (
                      <button
                        key={lang}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setCvLanguage(lang)}
                        className={cn(
                          "tactile-press focus-visible:ring-gold-bright inline-flex h-10 cursor-pointer items-center justify-center rounded-xl border px-3 font-sans text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:outline-none",
                          isSelected
                            ? "border-gold-core/65 bg-gold-core/15 text-gold-text"
                            : "border-border-strong bg-canvas/75 text-muted hover:border-gold-core/40 hover:text-foreground"
                        )}
                      >
                        {lang === "EN" ? t("cvLangEn") : t("cvLangId")}
                      </button>
                    );
                  })}
                </div>
              </div>

              {TURNSTILE_SITE_KEY && (
                <div className="min-h-[65px] pt-1">
                  <div ref={turnstileSlotRef} className="min-h-[65px]" />
                </div>
              )}

              {status === "error" && messageKey && (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3 font-sans text-xs leading-relaxed text-rose-800 dark:text-rose-200"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {messageKey === "rateLimited"
                      ? t("rateLimited", {
                          minutes: Math.max(
                            1,
                            Math.ceil((retryAfterSeconds ?? 900) / 60)
                          ),
                        })
                      : t(messageKey)}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 font-sans text-sm font-semibold hover:scale-[1.01] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>{t("submitting")}</span>
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" aria-hidden="true" />
                    <span>{t("submit")}</span>
                  </>
                )}
              </button>

              <p className="text-muted flex items-center justify-center gap-1.5 text-center font-sans text-[11px] leading-relaxed">
                <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{t("privacyFooter")}</span>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
