import Image from "next/image";
import { MapPin, Sparkles, Terminal } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionReveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings, getSkillGroups } from "@/lib/content";
import { localize } from "@/types/portfolio";

type AboutProps = {
  locale: AppLocale;
};

export async function About({ locale }: AboutProps) {
  const [t, siteSettings, skillGroups] = await Promise.all([
    getTranslations("About"),
    getSiteSettings(),
    getSkillGroups(),
  ]);

  const coreGroups = skillGroups.filter((g) => g.tier === "core");
  const exploringGroups = skillGroups.filter((g) => g.tier === "exploring");

  return (
    <section
      id="about"
      className="mx-auto max-w-6xl scroll-mt-7 px-4 py-20 sm:scroll-mt-3 sm:px-6 sm:py-24"
    >
      <SectionReveal>
        <div className="mb-10 space-y-2.5">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <h2 className="font-display text-foreground max-w-2xl text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
            {t("heading")}
          </h2>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Profile Photo or Clean Monogram Card & Bio */}
          <SpotlightCard className="border-border-subtle bg-surface/85 flex flex-col gap-6 rounded-2xl border p-6 backdrop-blur-sm sm:p-8 lg:col-span-5">
            <div className="border-border-strong bg-canvas/85 bg-micro-dot-matrix relative flex items-center gap-5 rounded-2xl border p-5">
              {siteSettings.profileImage ? (
                <div className="border-gold-core/50 bg-surface gold-glow relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border">
                  <Image
                    src={siteSettings.profileImage}
                    alt={siteSettings.ownerName}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="border-gold-core/50 bg-surface gold-glow font-display text-foreground flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border text-3xl font-extrabold tracking-tight">
                  {siteSettings.monogram}
                </div>
              )}
              <div className="min-w-0 space-y-1.5">
                <p className="font-display text-foreground text-lg font-bold tracking-[-0.02em]">
                  {siteSettings.ownerName}
                </p>
                <p className="text-gold-text font-sans text-xs font-semibold">
                  {localize(siteSettings.heroBadge, locale)}
                </p>
                <p className="text-muted flex items-center gap-1.5 font-sans text-xs">
                  <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{localize(siteSettings.location, locale)}</span>
                </p>
              </div>
            </div>

            {/* Bio Narrative */}
            <div className="space-y-4">
              {localize(siteSettings.aboutBio, locale).map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-foreground/90 font-sans text-sm leading-[1.75] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Factual Status Highlights */}
            <ul className="border-border-subtle space-y-2 border-t pt-5">
              {localize(siteSettings.statusHighlights, locale).map((item) => (
                <li
                  key={item}
                  className="text-muted flex items-center gap-2.5 font-sans text-xs leading-relaxed"
                >
                  <span
                    aria-hidden="true"
                    className="bg-gold-bright h-1.5 w-1.5 shrink-0 rounded-full"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SpotlightCard>

          {/* Right: Honest Engineering Stack (Core vs Exploring) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Core Stack */}
            <SpotlightCard className="border-gold-core/35 bg-surface/90 rounded-2xl border p-6 backdrop-blur-sm sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-foreground flex items-center gap-2 text-lg font-bold tracking-[-0.02em]">
                  <Terminal
                    className="text-gold-text h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>{t("coreHeading")}</span>
                </h3>
                <span className="cta-luminous-gold rounded-full px-3 py-1 font-sans text-[11px] font-semibold">
                  {t("coreBadge")}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {coreGroups.map((group) => (
                  <div key={group.id} className="space-y-2.5">
                    <h4 className="text-gold-text font-sans text-xs font-semibold">
                      {localize(group.label, locale)}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="border-border-strong bg-canvas/85 text-foreground hover:border-gold-core/50 rounded-lg border px-2.5 py-1 font-sans text-xs font-medium transition-colors"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>

            {/* Familiar / Exploring */}
            <SpotlightCard className="border-border-subtle bg-surface/65 rounded-2xl border border-dashed p-6 backdrop-blur-sm sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-foreground flex items-center gap-2 text-lg font-bold tracking-[-0.02em]">
                  <Sparkles
                    className="text-blue-mid h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>{t("exploringHeading")}</span>
                </h3>
                <span className="border-border-strong bg-canvas/70 text-muted rounded-full border px-3 py-1 font-sans text-[11px] font-medium">
                  {t("exploringBadge")}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {exploringGroups.map((group) => (
                  <div key={group.id} className="space-y-2.5">
                    <h4 className="text-muted font-sans text-xs font-semibold">
                      {localize(group.label, locale)}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="border-border-subtle bg-canvas/55 text-muted rounded-lg border px-2.5 py-1 font-sans text-xs"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </SectionReveal>
    </section>
  );
}
