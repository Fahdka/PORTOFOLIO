"use client";

import { useActionState, useEffect, useRef } from "react";
import Script from "next/script";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  submitContactAction,
  type ContactActionState,
} from "@/actions/contact";

const INITIAL_CONTACT_STATE: ContactActionState = {
  status: "idle",
};

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function ContactForm() {
  const t = useTranslations("Contact.form");
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(
    submitContactAction,
    INITIAL_CONTACT_STATE
  );

  useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
    }
  }, [state.status]);

  return (
    <div className="border-border-subtle bg-surface/90 rounded-2xl border p-6 backdrop-blur-sm sm:p-8">
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="lazyOnload"
        />
      )}

      <h3 className="font-display text-foreground mb-6 text-xl font-bold tracking-tight">
        {t("heading")}
      </h3>

      <form ref={formRef} action={formAction} className="space-y-4" noValidate>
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
              className="text-foreground font-mono text-[11px] font-medium tracking-wider uppercase"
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
              className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            />
            {state.fieldErrors?.name && (
              <p className="text-xs text-rose-500">
                {t(`errors.${state.fieldErrors.name}`)}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="contact-email"
              className="text-foreground font-mono text-[11px] font-medium tracking-wider uppercase"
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
              className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
            />
            {state.fieldErrors?.email && (
              <p className="text-xs text-rose-500">
                {t(`errors.${state.fieldErrors.email}`)}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-subject"
            className="text-foreground font-mono text-[11px] font-medium tracking-wider uppercase"
          >
            {t("subjectLabel")}
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            required
            placeholder={t("subjectPlaceholder")}
            aria-invalid={Boolean(state.fieldErrors?.subject)}
            className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
          />
          {state.fieldErrors?.subject && (
            <p className="text-xs text-rose-500">
              {t(`errors.${state.fieldErrors.subject}`)}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="contact-message"
            className="text-foreground font-mono text-[11px] font-medium tracking-wider uppercase"
          >
            {t("messageLabel")}
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={5}
            required
            placeholder={t("messagePlaceholder")}
            aria-invalid={Boolean(state.fieldErrors?.message)}
            className="border-border-strong bg-canvas/80 text-foreground placeholder:text-muted/70 focus-visible:border-gold-core focus-visible:ring-gold-bright/50 w-full resize-y rounded-xl border px-3.5 py-2.5 text-sm leading-relaxed transition-colors focus-visible:ring-2 focus-visible:outline-none"
          />
          {state.fieldErrors?.message && (
            <p className="text-xs text-rose-500">
              {t(`errors.${state.fieldErrors.message}`)}
            </p>
          )}
        </div>

        {TURNSTILE_SITE_KEY && (
          <div className="pt-1">
            <div
              className="cf-turnstile"
              data-sitekey={TURNSTILE_SITE_KEY}
              data-theme="auto"
            />
          </div>
        )}

        {state.status !== "idle" && state.messageKey && (
          <div
            role="status"
            aria-live="polite"
            className={
              state.status === "success"
                ? "flex items-start gap-2.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-3.5 text-xs leading-relaxed text-emerald-800 sm:text-sm dark:text-emerald-200"
                : "flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-800 sm:text-sm dark:text-rose-200"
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
            <span>{t(state.messageKey)}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          data-cursor="pointer"
          className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition-transform hover:scale-[1.01] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70"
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
