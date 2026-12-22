"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { useHydrated, useTheme } from "@wrksz/themes/client";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  submitContactAction,
  type ContactActionState,
} from "@/actions/contact";
import {
  SCOPE_PREFILL_EVENT,
  consumeScopePrefill,
} from "@/lib/scope-prefill";
import "@/types/turnstile";

const INITIAL_CONTACT_STATE: ContactActionState = {
  status: "idle",
};

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function ContactForm() {
  const t = useTranslations("Contact.form");
  const locale = useLocale();
  const { resolvedTheme } = useTheme();
  const hydrated = useHydrated();
  const containerRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const turnstileSlotRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [shouldMountTurnstile, setShouldMountTurnstile] = useState(false);
  const [turnstileScriptReady, setTurnstileScriptReady] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [prefillBadge, setPrefillBadge] = useState<string | null>(null);
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
    INITIAL_CONTACT_STATE
  );

  const handleActivateTurnstile = useCallback(() => {
    if (TURNSTILE_SITE_KEY) {
      setShouldMountTurnstile(true);
    }
  }, []);

  const handleClearPrefill = useCallback(() => {
    setSubject("");
    setMessage("");
    setPrefillBadge(null);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const applyPrefill = () => {
      const payload = consumeScopePrefill();
      if (!payload) return;

      rafId = window.requestAnimationFrame(() => {
        setSubject(payload.subject);
        setMessage(payload.message);
        setPrefillBadge(payload.summaryLabel);
        if (TURNSTILE_SITE_KEY) {
          setShouldMountTurnstile(true);
        }
      });
    };

    applyPrefill();
    window.addEventListener(SCOPE_PREFILL_EVENT, applyPrefill);

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener(SCOPE_PREFILL_EVENT, applyPrefill);
    };
  }, []);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || shouldMountTurnstile) return;

    const container = containerRef.current;
    if (!container) return;

    if (typeof IntersectionObserver === "undefined") {
      const timerId = window.setTimeout(() => {
        setShouldMountTurnstile(true);
      }, 0);
      return () => window.clearTimeout(timerId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMountTurnstile(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [shouldMountTurnstile]);

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !shouldMountTurnstile || !turnstileScriptReady) {
      return;
    }

    const slot = turnstileSlotRef.current;
    const api = window.turnstile;
    if (!slot || !api) {
      return;
    }

    if (widgetIdRef.current) {
      api.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    }

    const widgetId = api.render(slot, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: hydrated ? (resolvedTheme === "light" ? "light" : "dark") : "auto",
      language: locale,
    });
    widgetIdRef.current = widgetId;

    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
      }
      widgetIdRef.current = null;
    };
  }, [
    hydrated,
    locale,
    resolvedTheme,
    shouldMountTurnstile,
    turnstileScriptReady,
  ]);

  useEffect(() => {
    let rafId = 0;
    if (state.status === "success") {
      formRef.current?.reset();
      rafId = window.requestAnimationFrame(() => {
        setSubject("");
        setMessage("");
        setPrefillBadge(null);
      });
    }
    if (state.status !== "idle" && widgetIdRef.current && window.turnstile) {
      window.turnstile.reset(widgetIdRef.current);
    }
    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [state]);

  return (
    <div
      ref={containerRef}
      className="border-border-subtle bg-surface/90 rounded-2xl border p-6 backdrop-blur-sm sm:p-8"
    >
      {TURNSTILE_SITE_KEY && shouldMountTurnstile && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={() => setTurnstileScriptReady(true)}
        />
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-foreground text-xl font-bold tracking-[-0.025em]">
          {t("heading")}
        </h3>

        {prefillBadge && (
          <div className="border-gold-core/45 bg-gold-core/10 text-gold-text inline-flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 font-sans text-[11px] font-semibold">
            <SlidersHorizontal
              className="h-3 w-3 shrink-0"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="truncate">{t("prefillBadge")}</span>
            <button
              type="button"
              onClick={handleClearPrefill}
              aria-label={t("prefillClear")}
              className="hover:text-foreground focus-visible:ring-gold-bright ml-0.5 inline-flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <form
        ref={formRef}
        action={formAction}
        onFocusCapture={handleActivateTurnstile}
        onPointerDown={handleActivateTurnstile}
        className="space-y-4"
        noValidate
      >
        {/* Honeypot anti-bot field */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="companyWebsite">Company Website</label>
          <input
            id="companyWebsite"
            name="companyWebsite"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="contact-name"
              className="text-foreground/90 font-sans text-xs font-medium"
            >
              {t("nameLabel")}
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              required
              autoComplete="name"
              placeholder={t("namePlaceholder")}
              aria-invalid={Boolean(state.fieldErrors?.name)}
              className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            />
            {state.fieldErrors?.name && (
              <p className="font-sans text-xs text-rose-500">
                {t(`errors.${state.fieldErrors.name}`)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-email"
              className="text-foreground/90 font-sans text-xs font-medium"
            >
              {t("emailLabel")}
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t("emailPlaceholder")}
              aria-invalid={Boolean(state.fieldErrors?.email)}
              className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            />
            {state.fieldErrors?.email && (
              <p className="font-sans text-xs text-rose-500">
                {t(`errors.${state.fieldErrors.email}`)}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-subject"
            className="text-foreground/90 font-sans text-xs font-medium"
          >
            {t("subjectLabel")}
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder={t("subjectPlaceholder")}
            aria-invalid={Boolean(state.fieldErrors?.subject)}
            className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 font-sans text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
          />
          {state.fieldErrors?.subject && (
            <p className="font-sans text-xs text-rose-500">
              {t(`errors.${state.fieldErrors.subject}`)}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-message"
            className="text-foreground/90 font-sans text-xs font-medium"
          >
            {t("messageLabel")}
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t("messagePlaceholder")}
            aria-invalid={Boolean(state.fieldErrors?.message)}
            className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full resize-y rounded-xl border px-3.5 py-2.5 font-sans text-sm leading-relaxed transition-colors focus-visible:ring-2 focus-visible:outline-none"
          />
          {state.fieldErrors?.message && (
            <p className="font-sans text-xs text-rose-500">
              {t(`errors.${state.fieldErrors.message}`)}
            </p>
          )}
        </div>

        {TURNSTILE_SITE_KEY && (
          <div className="min-h-[65px] pt-1">
            <div ref={turnstileSlotRef} className="min-h-[65px]" />
          </div>
        )}

        {state.status !== "idle" && state.messageKey && (
          <div
            role="status"
            aria-live="polite"
            className={
              state.status === "success"
                ? "flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 font-sans text-xs leading-relaxed text-emerald-800 sm:text-sm dark:text-emerald-200"
                : "flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 font-sans text-xs leading-relaxed text-rose-800 sm:text-sm dark:text-rose-200"
            }
          >
            {state.status === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
            )}
            <span>
              {state.messageKey === "rateLimited"
                ? t("rateLimited", {
                    minutes: Math.max(
                      1,
                      Math.ceil((state.retryAfterSeconds ?? 900) / 60)
                    ),
                  })
                : t(state.messageKey)}
            </span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          data-cursor="pointer"
          className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 font-sans text-sm font-semibold hover:scale-[1.01] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{t("submitting")}</span>
            </>
          ) : (
            <>
              <span>{t("submit")}</span>
              <Send className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
