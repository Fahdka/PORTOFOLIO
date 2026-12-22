import { Download, FileCheck2, FileText } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ContactForm } from "@/components/contact/contact-form";
import { DirectChannelsBar } from "@/components/contact/direct-channels-bar";
import { RequestCvButton } from "@/components/cv/request-cv-button";
import { EditorialHeading, SectionReveal } from "@/components/motion/reveal";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings } from "@/lib/content";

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

  const rawCvUrl =
    locale === "id"
      ? (siteSettings.cvFileIdUrl ?? siteSettings.cvFileEnUrl)
      : (siteSettings.cvFileEnUrl ?? siteSettings.cvFileIdUrl);
  const primaryCvUrl =
    rawCvUrl && /^https?:\/\//i.test(rawCvUrl) ? rawCvUrl : null;
  const hasBothCvs = Boolean(
    siteSettings.cvFileIdUrl &&
      siteSettings.cvFileEnUrl &&
      /^https?:\/\//i.test(siteSettings.cvFileIdUrl) &&
      /^https?:\/\//i.test(siteSettings.cvFileEnUrl)
  );

  return (
    <section
      id="contact"
      className="mx-auto max-w-6xl scroll-mt-12 px-4 py-12 sm:scroll-mt-10 sm:px-6 sm:py-16 lg:scroll-mt-7 lg:py-20"
    >
      <SectionReveal>
        <div className="mb-8 sm:mb-10">
          <span className="text-gold-text block font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <EditorialHeading className="font-display text-ink mt-2.5 mb-3 max-w-2xl text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl sm:leading-[1.12] lg:text-[2.75rem] lg:leading-[1.12]">
            {t("heading")}
          </EditorialHeading>
          <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Circular Direct Channels Bar & CV Card */}
          <div className="space-y-6 lg:col-span-5">
            <DirectChannelsBar
              locale={locale}
              showWhatsapp={showWhatsapp}
              showPublicEmail={siteSettings.showPublicEmail}
              emailLocal={emailParts.local}
              emailDomain={emailParts.domain}
              socialLinks={siteSettings.socialLinks}
            />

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
                      <p className="text-foreground font-sans text-sm font-semibold">
                        {t("cvTitle")}
                      </p>
                      <p className="text-muted font-sans text-xs leading-relaxed">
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
                      className="cta-luminous-gold gold-glow tactile-press focus-visible:ring-gold-bright inline-flex h-9 items-center gap-2 rounded-full px-4 font-sans text-xs font-semibold focus-visible:ring-2 focus-visible:outline-none"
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
                        className="border-border-strong bg-canvas/80 text-foreground hover:border-gold-core/50 hover:text-gold-text tactile-press focus-visible:ring-gold-bright inline-flex h-9 items-center gap-2 rounded-full border px-4 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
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
                <div className="border-border-subtle bg-surface/85 space-y-4 rounded-2xl border p-5 backdrop-blur-sm">
                  <div className="flex items-start gap-3">
                    <span className="border-gold-core/40 bg-gold-core/10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
                      <FileCheck2
                        className="text-gold-text h-4 w-4"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-foreground font-sans text-sm font-semibold">
                          {t("cvGatedTitle")}
                        </p>
                        <span className="border-gold-core/35 bg-gold-core/10 text-gold-text rounded-full border px-2 py-0.5 font-sans text-[10px] font-semibold">
                          {t("cvVerifiedBadge")}
                        </span>
                      </div>
                      <p className="text-muted font-sans text-xs leading-relaxed">
                        {t("cvGatedDesc")}
                      </p>
                    </div>
                  </div>

                  <RequestCvButton
                    label={t("cvRequestCta")}
                    variant="card"
                    className="w-full sm:w-auto"
                  />
                </div>
              ))}
          </div>

          {/* Right: Validated Contact Form */}
          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
