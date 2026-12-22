"use client";

import { useState } from "react";
import { ArrowUpRight, Bookmark, Calendar, Clock } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { CategoryBadge } from "@/components/blog/category-badge";
import { SectionReveal } from "@/components/motion/reveal";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatPublishedDate } from "@/lib/blog-utils";
import { motionSprings } from "@/lib/motion";
import { useSmartNavigation } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import {
  localize,
  type BlogCategory,
  type BlogPost,
} from "@/types/portfolio";

type BlogIndexClientProps = {
  posts: readonly BlogPost[];
  categories: readonly BlogCategory[];
  locale: AppLocale;
};

export function BlogIndexClient({
  posts,
  categories,
  locale,
}: BlogIndexClientProps) {
  const t = useTranslations("Blog");
  const reducedMotion = useReducedMotion();
  const { handleLinkClick } = useSmartNavigation();
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [layoutArmed, setLayoutArmed] = useState(false);
  const armLayout = () => {
    if (!layoutArmed) setLayoutArmed(true);
  };
  const canAnimateLayout = !reducedMotion && layoutArmed;

  const filteredPosts =
    activeCategory === "all"
      ? posts
      : posts.filter((post) => post.category.slug === activeCategory);

  return (
    <SectionReveal className="space-y-8">
      {/* Category Filter Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label={t("filterAriaLabel")}
          onPointerEnter={armLayout}
          onFocusCapture={armLayout}
          onPointerDown={armLayout}
          className="border-border-subtle bg-surface/80 inline-flex max-w-full flex-wrap gap-1 rounded-2xl border p-1.5 backdrop-blur-sm md:rounded-full"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
            data-cursor="pointer"
            className={cn(
              "focus-visible:ring-gold-bright tactile-press relative cursor-pointer rounded-full px-3.5 py-1.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
              activeCategory === "all"
                ? canAnimateLayout
                  ? "text-gold-ink font-semibold"
                  : "bg-gold-core text-gold-ink font-semibold shadow-sm"
                : "text-muted hover:text-ink hover:bg-surface-elevated/70"
            )}
          >
            {activeCategory === "all" && (
              <motion.span
                layoutId={canAnimateLayout ? "blog-category-pill" : undefined}
                transition={motionSprings.snappy}
                className="bg-gold-core gold-glow pointer-events-none absolute inset-0 rounded-full shadow-sm"
              />
            )}
            <span className="relative z-10">{t("allCategories")}</span>
          </button>

          {categories.map((category) => {
            const isActive = activeCategory === category.slug;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category.slug)}
                data-cursor="pointer"
                className={cn(
                  "focus-visible:ring-gold-bright tactile-press relative cursor-pointer rounded-full px-3.5 py-1.5 font-sans text-xs font-medium focus-visible:ring-2 focus-visible:outline-none",
                  isActive
                    ? canAnimateLayout
                      ? "text-gold-ink font-semibold"
                      : "bg-gold-core text-gold-ink font-semibold shadow-sm"
                    : "text-muted hover:text-ink hover:bg-surface-elevated/70"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId={canAnimateLayout ? "blog-category-pill" : undefined}
                    transition={motionSprings.snappy}
                    className="bg-gold-core gold-glow pointer-events-none absolute inset-0 rounded-full shadow-sm"
                  />
                )}
                <span className="relative z-10">
                  {localize(category.title, locale)}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-muted font-sans text-xs font-medium">
          {t("articleCount", { count: filteredPosts.length })}
        </span>
      </div>

      {/* Posts Grid or Empty State */}
      {filteredPosts.length === 0 ? (
        <div className="border-border-subtle bg-surface/65 rounded-2xl border border-dashed p-12 text-center">
          <p className="text-muted font-sans text-sm">{t("emptyCategory")}</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const title = localize(post.title, locale);
            const excerpt = localize(post.excerpt, locale);
            const readingTime = localize(post.readingTimeMinutes, locale);

            return (
              <SpotlightCard
                key={post.id}
                className="group border-border-subtle bg-surface/85 hover:border-gold-core/45 h-full min-w-0 rounded-2xl border backdrop-blur-sm"
              >
                <Link
                  href={`/blog/${post.slug}`}
                  onClick={handleLinkClick(`/blog/${post.slug}`)}
                  data-cursor="case"
                  className="focus-visible:ring-gold-bright relative z-10 flex h-full flex-col justify-between gap-6 rounded-2xl p-6 outline-none focus-visible:ring-2 focus-visible:outline-none sm:p-7"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CategoryBadge
                        label={localize(post.category.title, locale)}
                        accentColor={post.category.accentColor}
                      />
                      {post.featured && (
                        <span className="text-gold-text inline-flex items-center gap-1 font-sans text-[11px] font-semibold">
                          <Bookmark
                            className="h-3 w-3"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>{t("featuredBadge")}</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <h2 className="font-display text-foreground group-hover:text-gold-text text-xl font-bold tracking-[-0.025em] transition-colors sm:text-2xl">
                        {title}
                      </h2>
                      <p className="text-muted font-sans text-sm leading-relaxed">
                        {excerpt}
                      </p>
                    </div>

                    {post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {post.tags.slice(0, 4).map((tag) => (
                          <span
                            key={tag}
                            className="border-border-subtle bg-canvas/70 text-muted rounded-md border px-2 py-0.5 font-sans text-[11px]"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-border-subtle flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                    <div className="text-muted font-display flex flex-wrap items-center gap-3 text-[11px] font-medium tabular-nums tracking-tight">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <time dateTime={post.publishedAt}>
                          {formatPublishedDate(post.publishedAt, locale)}
                        </time>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{t("minRead", { minutes: readingTime })}</span>
                      </span>
                    </div>

                    <span className="text-foreground group-hover:text-gold-text inline-flex items-center gap-1 font-sans text-xs font-semibold transition-colors">
                      <span>{t("readArticle")}</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </SectionReveal>
  );
}
