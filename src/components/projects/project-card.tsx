import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SmartLink } from "@/components/layout/smart-link";
import { DeploymentBadge } from "@/components/projects/deployment-badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import type { AppLocale } from "@/i18n/routing";
import { localize, type ProjectCaseStudy } from "@/types/portfolio";

type ProjectCardProps = {
  project: ProjectCaseStudy;
  locale: AppLocale;
};

const MAX_VISIBLE_STACK = 6;

function normalizeMetricValue(value: string): string {
  if (value === "225 / 225") return "225/225 Tests";
  return value;
}

export async function ProjectCard({ project, locale }: ProjectCardProps) {
  const t = await getTranslations("Projects");
  const visibleStack = project.techStack.slice(0, MAX_VISIBLE_STACK);
  const remainingCount = project.techStack.length - visibleStack.length;

  return (
    <SpotlightCard
      as="article"
      tilt
      className="group border-border-subtle bg-surface/90 hover:border-gold-core/45 flex h-full min-w-0 flex-col rounded-2xl border backdrop-blur-sm"
    >
      <SmartLink
        href={`/projects/${project.slug}`}
        data-cursor="case"
        className="focus-visible:ring-gold-bright relative z-10 flex h-full flex-col justify-between gap-6 rounded-2xl p-5 outline-none focus-visible:ring-2 focus-visible:outline-none sm:p-7"
      >
        <div className="space-y-5">
          {project.coverImage && (
            <div className="border-border-subtle bg-canvas relative aspect-[16/9] w-full overflow-hidden rounded-xl border">
              <Image
                src={project.coverImage}
                alt={
                  project.coverImageAlt
                    ? localize(project.coverImageAlt, locale)
                    : localize(project.title, locale)
                }
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 560px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
          )}

          {/* Header Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <DeploymentBadge status={project.deploymentStatus} compact />
            <span className="text-muted font-display text-xs font-semibold tabular-nums tracking-tight">
              {project.year}
            </span>
          </div>

          {/* Title & Full Tagline (no truncation) */}
          <div className="space-y-2.5">
            <h3 className="font-display text-foreground group-hover:text-gold-text text-xl font-bold tracking-[-0.025em] transition-colors sm:text-2xl">
              {localize(project.title, locale)}
            </h3>
            <p className="text-muted max-w-[60ch] font-sans text-sm leading-relaxed">
              {localize(project.tagline, locale)}
            </p>
          </div>

          {/* Role & Team */}
          <div className="border-border-subtle flex flex-wrap items-center gap-x-2.5 gap-y-1 border-y py-3 font-sans text-xs">
            <span className="text-foreground/90 font-medium">
              {localize(project.role, locale)}
            </span>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <span className="text-muted">
              {localize(project.teamContext, locale)}
            </span>
          </div>

          {/* Verified Metrics Chips */}
          <div className="grid grid-cols-2 gap-2.5">
            {project.metrics.map((metric) => (
              <div
                key={metric.value}
                className="border-border-subtle bg-canvas/70 rounded-xl border px-3 py-2.5"
              >
                <div className="text-foreground font-display text-sm font-semibold tabular-nums tracking-tight">
                  {normalizeMetricValue(metric.value)}
                </div>
                <div className="text-muted mt-0.5 font-sans text-[11px] leading-tight">
                  {localize(metric.label, locale)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer: Tech Stack + CTA */}
        <div className="space-y-4 pt-2">
          <div className="flex flex-wrap gap-1.5">
            {visibleStack.map((tech) => (
              <span
                key={tech}
                className="border-border-subtle bg-canvas/60 text-muted rounded-md border px-2 py-0.5 font-sans text-[11px]"
              >
                {tech}
              </span>
            ))}
            {remainingCount > 0 && (
              <span className="border-gold-core/35 bg-gold-core/10 text-gold-text rounded-md border px-2 py-0.5 font-sans text-[11px] font-medium">
                {t("moreStack", { count: remainingCount })}
              </span>
            )}
          </div>

          <div className="text-foreground group-hover:text-gold-text flex items-center justify-between font-sans text-sm font-semibold transition-colors">
            <span>{t("readCaseStudy")}</span>
            <ArrowUpRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </div>
      </SmartLink>
    </SpotlightCard>
  );
}
