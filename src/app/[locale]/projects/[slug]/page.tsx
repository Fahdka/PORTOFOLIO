import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Lock,
  MessageSquare,
} from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ArchitecturePreview } from "@/components/projects/architecture-preview";
import { DeploymentBadge } from "@/components/projects/deployment-badge";
import { ProjectDetailSkeleton } from "@/components/projects/project-detail-skeleton";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { getNextProject, getProjectBySlug, getProjects } from "@/lib/content";
import { localize } from "@/types/portfolio";

type ProjectDetailPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const projects = await getProjects();
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({
      locale,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: ProjectDetailPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Case Study Not Found — Fahd Khalaf Raissa",
    };
  }

  const typedLocale = locale as AppLocale;
  const title = localize(project.title, typedLocale);
  const description = localize(project.tagline, typedLocale);

  return {
    title: `${title} — Fahd Khalaf Raissa`,
    description,
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: {
        en: `/en/projects/${slug}`,
        id: `/id/projects/${slug}`,
      },
    },
  };
}

export default function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}

async function ProjectDetailContent({ params }: ProjectDetailPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const [t, nextProject] = await Promise.all([
    getTranslations({ locale: typedLocale, namespace: "CaseStudy" }),
    getNextProject(project.slug),
  ]);

  const isLiveWithUrl =
    project.deploymentStatus === "live" && Boolean(project.liveUrl);
  const isMaintenance = project.deploymentStatus === "maintenance";
  const showPublicRepo = !project.isPrivateRepo && Boolean(project.repoUrl);

  return (
    <article className="mx-auto max-w-5xl px-4 pt-28 pb-24 sm:px-6 sm:pt-36">
      {/* Back Link */}
      <Link
        href="/#works"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backToWorks")}</span>
      </Link>

      {/* Case Study Header */}
      <header className="mt-8 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="border-gold-core/40 bg-gold-core/10 text-gold-text inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-medium tracking-wider">
            {project.indexNumber} {"//"} {t("caseStudyTag")}
          </span>
          <DeploymentBadge status={project.deploymentStatus} />
        </div>

        <div className="space-y-4">
          <h1 className="font-display text-foreground text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
            {localize(project.title, typedLocale)}
          </h1>
          <p className="text-muted max-w-3xl text-base leading-relaxed sm:text-lg">
            {localize(project.tagline, typedLocale)}
          </p>
        </div>

        {/* Meta Grid */}
        <dl className="border-border-subtle bg-surface/80 grid gap-4 rounded-2xl border p-5 backdrop-blur-sm sm:grid-cols-3 sm:p-6">
          <div>
            <dt className="text-muted font-mono text-[11px] tracking-wider uppercase">
              {t("roleLabel")}
            </dt>
            <dd className="text-foreground mt-1 text-sm font-semibold">
              {localize(project.role, typedLocale)}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-mono text-[11px] tracking-wider uppercase">
              {t("teamLabel")}
            </dt>
            <dd className="text-foreground mt-1 text-sm font-semibold">
              {localize(project.teamContext, typedLocale)}
            </dd>
          </div>
          <div>
            <dt className="text-muted font-mono text-[11px] tracking-wider uppercase">
              {t("yearLabel")}
            </dt>
            <dd className="text-foreground mt-1 font-mono text-sm font-semibold">
              {project.year}
            </dd>
          </div>
        </dl>

        {/* Safe Action Bar (prevents dead links) */}
        <div className="flex flex-wrap items-center gap-3">
          {isLiveWithUrl && project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("visitLive")}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          {isMaintenance && (
            <Link
              href="/#contact"
              data-cursor="pointer"
              className="cta-luminous-gold gold-glow focus-visible:ring-gold-bright inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-bold transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:outline-none"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>{t("requestDemo")}</span>
            </Link>
          )}

          {project.isPrivateRepo && (
            <span className="border-border-strong bg-surface/80 text-muted inline-flex h-11 items-center gap-2 rounded-full border px-4 font-mono text-xs">
              <Lock className="text-gold-text h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("privateRepoBadge")}</span>
            </span>
          )}

          {showPublicRepo && project.repoUrl && (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="pointer"
              className="border-border-strong bg-surface/80 text-foreground hover:border-gold-core/50 focus-visible:ring-gold-bright inline-flex h-11 items-center gap-2 rounded-full border px-5 font-mono text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <span>{t("viewSource")}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          )}
        </div>

        {/* Honest Maintenance Notice */}
        {isMaintenance && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-500/35 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-900 sm:text-sm dark:text-amber-200">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
              aria-hidden="true"
            />
            <p>
              {project.deploymentNote
                ? localize(project.deploymentNote, typedLocale)
                : t("maintenanceNotice")}
            </p>
          </div>
        )}
      </header>

      {/* Verified Metrics Strip */}
      <section className="mt-12" aria-labelledby="metrics-heading">
        <h2
          id="metrics-heading"
          className="text-gold-text mb-4 font-mono text-xs tracking-[0.12em] uppercase"
        >
          {t("metricsHeading")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {project.metrics.map((metric) => (
            <div
              key={metric.value}
              className="border-border-subtle bg-surface/85 rounded-2xl border p-5 backdrop-blur-sm"
            >
              <div className="font-display text-foreground text-2xl font-extrabold tracking-tight">
                {metric.value}
              </div>
              <div className="text-foreground/90 mt-1 text-xs font-semibold">
                {localize(metric.label, typedLocale)}
              </div>
              {metric.detail && (
                <div className="text-muted mt-1 font-mono text-[11px]">
                  {localize(metric.detail, typedLocale)}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Optional Cover Image & Visual Architecture Preview Frame */}
      {project.coverImage && (
        <div className="border-border-subtle bg-canvas relative mt-12 aspect-[16/9] w-full overflow-hidden rounded-2xl border">
          <Image
            src={project.coverImage}
            alt={
              project.coverImageAlt
                ? localize(project.coverImageAlt, typedLocale)
                : localize(project.title, typedLocale)
            }
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 960px"
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-12">
        <ArchitecturePreview
          preview={project.previewDiagram}
          locale={typedLocale}
          note={t("diagramNote")}
        />
      </div>

      {/* Optional Production Screenshots Gallery */}
      {project.gallery && project.gallery.length > 0 && (
        <section className="mt-14 space-y-5">
          <h2 className="text-gold-text font-mono text-xs tracking-[0.12em] uppercase">
            {t("galleryHeading")}
          </h2>
          <div className="grid gap-5 md:grid-cols-2">
            {project.gallery.map((item) => (
              <figure
                key={item.url}
                className="border-border-subtle bg-surface/80 overflow-hidden rounded-2xl border"
              >
                <div className="bg-canvas relative aspect-[16/10] w-full">
                  <Image
                    src={item.url}
                    alt={
                      item.alt
                        ? localize(item.alt, typedLocale)
                        : localize(project.title, typedLocale)
                    }
                    fill
                    sizes="(max-width: 768px) 100vw, 480px"
                    className="object-cover"
                  />
                </div>
                {item.caption && (
                  <figcaption className="text-muted px-4 py-3 font-mono text-[11px]">
                    {localize(item.caption, typedLocale)}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Narrative Case Study Sections */}
      <div className="mt-16 space-y-16">
        {/* 01 // Context & Problem */}
        <section className="space-y-4">
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
            {t("sections.problem")}
          </h2>
          <div className="max-w-3xl space-y-4">
            {localize(project.problem, typedLocale).map((paragraph) => (
              <p
                key={paragraph}
                className="text-foreground/90 text-base leading-[1.75]"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        {/* 02 // System Architecture & Solution */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
              {t("sections.solution")}
            </h2>
            <p className="text-foreground/90 text-base leading-[1.75]">
              {localize(project.solutionIntro, typedLocale)}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {project.solutionSurfaces.map((surface) => (
              <div
                key={surface.id}
                className="border-border-subtle bg-surface/85 flex flex-col gap-4 rounded-2xl border p-6 backdrop-blur-sm"
              >
                <span className="text-gold-text font-mono text-[11px] font-medium tracking-wider">
                  {localize(surface.badge, typedLocale)}
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-foreground text-lg font-bold">
                    {localize(surface.title, typedLocale)}
                  </h3>
                  <p className="text-muted text-sm leading-relaxed">
                    {localize(surface.summary, typedLocale)}
                  </p>
                </div>
                <ul className="space-y-2 pt-1">
                  {localize(surface.highlights, typedLocale).map((item) => (
                    <li
                      key={item}
                      className="text-foreground/90 flex items-start gap-2.5 text-sm leading-relaxed"
                    >
                      <CheckCircle2
                        className="text-gold-text mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 03 // Key Engineering Decisions */}
        <section className="space-y-6">
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
            {t("sections.decisions")}
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            {project.architectureDecisions.map((decision, idx) => (
              <div
                key={decision.title.en}
                className="border-border-subtle bg-surface/85 flex flex-col gap-3 rounded-2xl border p-6 backdrop-blur-sm"
              >
                <span className="text-gold-text font-mono text-xs font-medium tracking-wider">
                  DECISION {String(idx + 1).padStart(2, "0")}
                </span>
                <h3 className="font-display text-foreground text-lg font-bold tracking-tight">
                  {localize(decision.title, typedLocale)}
                </h3>
                <p className="text-muted text-sm leading-[1.7]">
                  {localize(decision.description, typedLocale)}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 04 // Outcomes & Tech Stack */}
        <section className="space-y-8">
          <h2 className="font-display text-foreground text-2xl font-bold tracking-tight">
            {t("sections.outcomes")}
          </h2>

          <ul className="max-w-3xl space-y-3">
            {localize(project.outcomes, typedLocale).map((outcome) => (
              <li
                key={outcome}
                className="border-border-subtle bg-surface/75 text-foreground/90 flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed sm:text-base"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500"
                  aria-hidden="true"
                />
                <span>{outcome}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-3">
            <h3 className="text-muted font-mono text-xs tracking-wider uppercase">
              {t("sections.techStack")}
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <span
                  key={tech}
                  className="border-border-strong bg-surface/85 text-foreground rounded-lg border px-3 py-1.5 font-mono text-xs"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Next Case Study Footer Navigation */}
      <nav
        aria-label={t("nextCaseStudy")}
        className="border-border-subtle mt-20 border-t pt-10"
      >
        <Link
          href={`/projects/${nextProject.slug}`}
          data-cursor="case"
          className="group border-border-subtle bg-surface/85 gold-border-shimmer focus-visible:ring-gold-bright flex flex-col justify-between gap-4 rounded-2xl border p-6 backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none sm:flex-row sm:items-center sm:p-8"
        >
          <div className="space-y-1.5">
            <span className="text-gold-text font-mono text-xs tracking-wider uppercase">
              {t("nextCaseStudy")} · {nextProject.indexNumber}
            </span>
            <p className="font-display text-foreground group-hover:text-gold-text text-xl font-bold tracking-tight transition-colors sm:text-2xl">
              {localize(nextProject.title, typedLocale)}
            </p>
            <p className="text-muted text-sm">
              {localize(nextProject.tagline, typedLocale)}
            </p>
          </div>

          <span className="border-border-strong bg-canvas text-foreground group-hover:border-gold-core/60 group-hover:text-gold-text inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors">
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
      </nav>
    </article>
  );
}
