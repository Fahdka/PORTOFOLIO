import { Compass, Terminal } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ProfileFlipCard } from "@/components/about/profile-flip-card";
import { EditorialHeading, SectionReveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { AppLocale } from "@/i18n/routing";
import { getSiteSettings, getSkillGroups } from "@/lib/content";
import { cn } from "@/lib/utils";
import { localize, type SkillDomain } from "@/types/portfolio";

type AboutProps = {
  locale: AppLocale;
};

const DOMAIN_PILL_STYLE: Record<SkillDomain, string> = {
  frontend:
    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  modern_web:
    "border-blue-500/20 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  backend:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  database:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  infra:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  ai_cloud:
    "border-amber-500/20 bg-amber-500/10 text-amber-800 dark:text-amber-300",
};

const SKILL_CHIP_COMPACT_LABELS: Record<string, string> = {
  "GraphQL (Apollo Server v5)": "GraphQL (Apollo v5)",
  "AI & Machine Learning Fundamentals (Dicoding/IDCamp)":
    "AI / ML (Dicoding/IDCamp)",
  "Cloud Computing Fundamentals (AWS Academy)": "Cloud (AWS Academy)",
  "Cisco Networking Basics": "Cisco Networking",
};

function formatSkillChipLabel(rawLabel: string): string {
  const trimmed = rawLabel.trim();
  return SKILL_CHIP_COMPACT_LABELS[trimmed] ?? trimmed;
}

export async function About({ locale }: AboutProps) {
  const [t, siteSettings, skillGroups] = await Promise.all([
    getTranslations("About"),
    getSiteSettings(),
    getSkillGroups(),
  ]);

  const coreGroups = skillGroups.filter((g) => g.tier === "core");
  const exploringGroups = skillGroups.filter((g) => g.tier === "exploring");
  const bioParagraphs = localize(siteSettings.aboutBio, locale);
  const bioSummary =
    bioParagraphs.length > 1 ? bioParagraphs[1] : (bioParagraphs[0] ?? "");

  return (
    <section
      id="about"
      className="mx-auto max-w-6xl scroll-mt-12 px-4 py-12 sm:scroll-mt-10 sm:px-6 sm:py-16 lg:scroll-mt-7 lg:py-20"
    >
      <SectionReveal>
        <div className="mb-8 sm:mb-10">
          <span className="text-gold-text block font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <EditorialHeading className="font-display text-ink mt-2.5 max-w-2xl text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl sm:leading-[1.12] lg:text-[2.75rem] lg:leading-[1.12]">
            {t("heading")}
          </EditorialHeading>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Interactive 3D Flip Profile Card */}
          <div className="lg:col-span-5">
            <ProfileFlipCard
              ownerName={siteSettings.ownerName}
              monogram={siteSettings.monogram}
              profileImage={siteSettings.profileImage}
              role={localize(siteSettings.heroBadge, locale)}
              location={localize(siteSettings.location, locale)}
              bioSummary={bioSummary}
            />
          </div>

          {/* Right: Honest Engineering Stack (Core vs Exploring) */}
          <div className="space-y-6 lg:col-span-7">
            {/* Core Stack */}
            <SpotlightCard className="border-gold-core/35 bg-surface/90 rounded-2xl border p-6 backdrop-blur-sm sm:p-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-foreground flex items-center gap-2 text-lg font-bold tracking-[-0.02em]">
                  <Terminal
                    className="text-gold-text h-4 w-4"
                    strokeWidth={1.75}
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
                          className={cn(
                            "inline-flex max-w-full items-center rounded-lg border px-2.5 py-1 font-sans text-xs leading-snug font-medium",
                            DOMAIN_PILL_STYLE[group.domain]
                          )}
                        >
                          {formatSkillChipLabel(item)}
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
                  <Compass
                    className="h-4 w-4 text-blue-600 dark:text-blue-400"
                    strokeWidth={1.75}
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
                          className={cn(
                            "inline-flex max-w-full items-center rounded-lg border px-2.5 py-1 font-sans text-xs leading-snug font-medium",
                            DOMAIN_PILL_STYLE[group.domain]
                          )}
                        >
                          {formatSkillChipLabel(item)}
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
