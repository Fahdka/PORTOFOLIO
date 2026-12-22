import { getTranslations } from "next-intl/server";
import { MaskedHeading, SectionReveal } from "@/components/motion/reveal";
import { ExperienceTimeline } from "@/components/sections/experience-timeline";
import type { AppLocale } from "@/i18n/routing";
import { getExperiences } from "@/lib/content";

type ExperienceProps = {
  locale: AppLocale;
};

export async function Experience({ locale }: ExperienceProps) {
  const [t, experiences] = await Promise.all([
    getTranslations("Experience"),
    getExperiences(),
  ]);

  return (
    <section
      id="experience"
      className="mx-auto max-w-6xl scroll-mt-7 px-4 py-20 sm:scroll-mt-3 sm:px-6 sm:py-24"
    >
      <SectionReveal>
        <div className="mb-10 space-y-2.5">
          <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <MaskedHeading className="font-display text-foreground text-3xl font-extrabold tracking-[-0.025em] sm:text-4xl">
            {t("heading")}
          </MaskedHeading>
          <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <ExperienceTimeline items={experiences} locale={locale} />
      </SectionReveal>
    </section>
  );
}
