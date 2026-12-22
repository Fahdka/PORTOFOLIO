import { getTranslations } from "next-intl/server";
import { EditorialHeading, SectionReveal } from "@/components/motion/reveal";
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
      className="mx-auto max-w-6xl scroll-mt-12 px-4 py-12 sm:scroll-mt-10 sm:px-6 sm:py-16 lg:scroll-mt-7 lg:py-20"
    >
      <SectionReveal>
        <div className="mb-8 sm:mb-10">
          <span className="text-gold-text block font-sans text-xs font-semibold tracking-wide">
            {t("eyebrow")}
          </span>
          <EditorialHeading className="font-display text-ink mt-2.5 mb-3 text-3xl leading-[1.12] font-bold tracking-[-0.03em] sm:text-4xl sm:leading-[1.12] lg:text-[2.75rem] lg:leading-[1.12]">
            {t("heading")}
          </EditorialHeading>
          <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <ExperienceTimeline items={experiences} locale={locale} />
      </SectionReveal>
    </section>
  );
}
