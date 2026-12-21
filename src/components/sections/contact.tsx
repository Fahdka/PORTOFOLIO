import {
  ArrowUpRight,
  Download,
  FileText,
  MessageCircle,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact/contact-form";
import { CopyEmailButton } from "@/components/contact/copy-email-button";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";
import { localize } from "@/types/portfolio";

type ContactProps = {
  locale: AppLocale;
};

function splitEmailParts(email: string | undefined): {
  local?: string;
  domain?: string;
} {
  if (!email) return {};
  const atIndex = email.indexOf("@");
  if (atIndex <= 0 || atIndex === email.length - 1) return {};
  return {
    local: email.slice(0, atIndex),
    domain: email.slice(atIndex + 1),
  };
}

export async function Contact({ locale }: ContactProps) {
  const [t, siteSettings] = await Promise.all([
    getTranslations("Contact"),
    getSiteSettings(),
  ]);

  const showWhatsapp =
    siteSettings.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";

  const emailParts = splitEmailParts(siteSettings.publicEmail);

  const primarySocials = siteSettings.socialLinks.filter(
    (s) => s.priority === "primary"
  );
  const secondarySocials = siteSettings.socialLinks.filter(
    (s) => s.priority === "secondary"
  );

  const primaryCvUrl =
    locale === "id"
      ? (siteSettings.cvFileIdUrl ?? siteSettings.cvFileEnUrl)
      : (siteSettings.cvFileEnUrl ?? siteSettings.cvFileIdUrl);
  const hasBothCvs = Boolean(
    siteSettings.cvFileIdUrl && siteSettings.cvFileEnUrl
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
          {(siteSettings.showPublicEmail || showWhatsapp) && (
            <div className="border-border-subtle bg-surface/85 space-y-3 rounded-2xl border p-5 backdrop-blur-sm sm:p-6">
              <h3 className="text-muted mb-3 font-mono text-[11px] font-medium tracking-wider uppercase">
                {t("directHeading")}
              </h3>

              {siteSettings.showPublicEmail && (
                <CopyEmailButton
                  emailLocal={emailParts.local}
                  emailDomain={emailParts.domain}
                />
              )}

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
          )}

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

          {/* Dynamic CV Download or Honest Status Card */}
          {siteSettings.showCvButton &&
            (primaryCvUrl ? (
              <div className="border-gold-core/40 bg-surface/90 space-y-3 rounded-2xl border p-5 backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <span className="border-gold-core/40 bg-gold-core/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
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
                      {t("cvDownload")}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={primaryCvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    data-cursor="pointer"
                    className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-9 items-center gap-2 rounded-full px-4 font-mono text-xs font-bold focus-visible:ring-2 focus-visible:outline-none"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {locale === "id" && siteSettings.cvFileIdUrl
                        ? t("cvDownloadId")
                        : siteSettings.cvFileEnUrl
                          ? t("cvDownloadEn")
                          : t("cvDownloadId")}
                    </span>
                  </a>

                  {hasBothCvs && (
                    <a
                      href={
                        locale === "id"
                          ? (siteSettings.cvFileEnUrl ?? "#")
                          : (siteSettings.cvFileIdUrl ?? "#")
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      data-cursor="pointer"
                      className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 hover:text-gold-text focus-visible:ring-gold-bright inline-flex h-9 items-center gap-2 rounded-full border px-4 font-mono text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {locale === "id"
                          ? t("cvDownloadEn")
                          : t("cvDownloadId")}
                      </span>
                    </a>
                  )}
                </div>
              </div>
            ) : (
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
                    {localize(siteSettings.cvPlaceholderNote, locale)}
                  </p>
                </div>
              </div>
            ))}
        </div>

        {/* Right: Validated Contact Form */}
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
