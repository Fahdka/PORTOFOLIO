import {
  ArrowUpRight,
  FileText,
  MessageCircle,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact/contact-form";
import { CopyEmailButton } from "@/components/contact/copy-email-button";
import { SITE_SETTINGS } from "@/data/profile";
import type { AppLocale } from "@/i18n/routing";
import { localize } from "@/types/portfolio";

type ContactProps = {
  locale: AppLocale;
};

export async function Contact({ locale }: ContactProps) {
  const t = await getTranslations("Contact");

  const showWhatsapp =
    SITE_SETTINGS.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";

  const primarySocials = SITE_SETTINGS.socialLinks.filter(
    (s) => s.priority === "primary"
  );
  const secondarySocials = SITE_SETTINGS.socialLinks.filter(
    (s) => s.priority === "secondary"
  );

  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl scroll-mt-28 px-4 py-20 sm:px-6 sm:py-24"
    >
      <div className="mb-10 space-y-2.5">
        <span className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
          {t("eyebrow")}
        </span>
        <h2 className="font-display text-foreground max-w-2xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
          {t("heading")}
        </h2>
        <p className="text-muted max-w-[60ch] text-sm leading-relaxed sm:text-base">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Direct Channels, Socials, CV Status */}
        <div className="space-y-6 lg:col-span-5">
          <div className="border-border-subtle bg-surface/85 space-y-3 rounded-2xl border p-5 backdrop-blur-sm sm:p-6">
            <h3 className="text-muted mb-3 font-mono text-[11px] font-medium tracking-wider uppercase">
              {t("directHeading")}
            </h3>

            <CopyEmailButton />

            {showWhatsapp && (
              <a
                href={`/api/contact/whatsapp?locale=${locale}`}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="pointer"
                className="group border-border-strong bg-canvas/75 hover:border-emerald-500/45 focus-visible:ring-gold-bright flex w-full items-center justify-between gap-3 rounded-2xl border p-4 transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10">
                    <MessageCircle
                      className="h-4 w-4 text-emerald-500"
                      aria-hidden="true"
                    />
                  </span>
                  <div className="flex flex-col leading-tight">
                    <span className="text-foreground text-sm font-semibold">
                      {t("whatsappCta")}
                    </span>
                    <span className="text-muted mt-1 font-mono text-[11px]">
                      {t("whatsappSub")}
                    </span>
                  </div>
                </div>
                <ArrowUpRight
                  className="text-muted h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-500"
                  aria-hidden="true"
                />
              </a>
            )}
          </div>

          {/* Social Profiles */}
          <div className="border-border-subtle bg-surface/85 space-y-4 rounded-2xl border p-5 backdrop-blur-sm sm:p-6">
            <h3 className="text-muted font-mono text-[11px] font-medium tracking-wider uppercase">
              {t("socialsHeading")}
            </h3>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {primarySocials.map((social) => (
                <a
                  key={social.platform}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="pointer"
                  className="group border-border-strong bg-canvas/70 hover:border-gold-core/50 focus-visible:ring-gold-bright flex items-center justify-between gap-2 rounded-xl border px-4 py-3 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                >
                  <div className="min-w-0 leading-tight">
                    <div className="text-foreground text-sm font-semibold">
                      {social.label}
                    </div>
                    <div className="text-muted mt-0.5 truncate font-mono text-[10px]">
                      {social.handle}
                    </div>
                  </div>
                  <ArrowUpRight
                    className="text-muted group-hover:text-gold-text h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>

            {secondarySocials.length > 0 && (
              <div className="border-border-subtle flex flex-wrap items-center gap-2 border-t pt-3">
                <span className="text-muted font-mono text-[10px] uppercase">
                  {t("secondaryLinks")}:
                </span>
                {secondarySocials.map((social) => (
                  <a
                    key={social.platform}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="pointer"
                    className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-1 rounded-full font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <span>
                      {social.label} ({social.handle})
                    </span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Honest CV Status Card */}
          <div className="border-border-subtle bg-surface/65 flex items-start gap-3 rounded-2xl border border-dashed p-5 backdrop-blur-sm">
            <span className="border-gold-core/35 bg-gold-core/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
              <FileText
                className="text-gold-text h-4 w-4"
                aria-hidden="true"
              />
            </span>
            <div className="space-y-1">
              <p className="text-foreground text-xs font-semibold">
                {t("cvTitle")}
              </p>
              <p className="text-muted text-xs leading-relaxed">
                {localize(SITE_SETTINGS.cvPlaceholderNote, locale)}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Validated Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
