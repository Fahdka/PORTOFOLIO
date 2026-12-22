import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Calendar, Clock } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BlogPostSkeleton } from "@/components/blog/blog-post-skeleton";
import { CategoryBadge } from "@/components/blog/category-badge";
import { PortableTextRenderer } from "@/components/blog/portable-text-renderer";
import { TableOfContents } from "@/components/blog/table-of-contents";
import { SmartLink } from "@/components/layout/smart-link";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { routing, type AppLocale } from "@/i18n/routing";
import { extractHeadings, formatPublishedDate } from "@/lib/blog-utils";
import {
  getBlogPostBySlug,
  getBlogPosts,
  getRelatedBlogPosts,
} from "@/lib/content";
import { highlightBlocksCodeMap } from "@/lib/shiki";
import { safeJsonLd } from "@/lib/sanitize";
import { localize } from "@/types/portfolio";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";

type BlogPostPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return routing.locales.flatMap((locale) =>
    posts.map((post) => ({
      locale,
      slug: post.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Article Not Found — Fahd Khalaf Raissa",
    };
  }

  const typedLocale = locale as AppLocale;
  const title = localize(post.title, typedLocale);
  const description = localize(post.excerpt, typedLocale);

  return {
    title,
    description,
    keywords: post.tags,
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages: {
        en: `/en/blog/${slug}`,
        id: `/id/blog/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/${locale}/blog/${slug}`,
      type: "article",
      publishedTime: post.publishedAt,
      authors: ["Fahd Khalaf Raissa"],
      tags: post.tags,
      ...(post.coverImage ? { images: [{ url: post.coverImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default function BlogPostPage({ params }: BlogPostPageProps) {
  return (
    <Suspense fallback={<BlogPostSkeleton />}>
      <BlogPostContent params={params} />
    </Suspense>
  );
}

async function BlogPostContent({ params }: BlogPostPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const localizedBody = localize(post.body, typedLocale);

  const [t, highlightedCodeMap, relatedPosts] = await Promise.all([
    getTranslations({ locale: typedLocale, namespace: "Blog" }),
    highlightBlocksCodeMap(localizedBody),
    getRelatedBlogPosts(post.slug),
  ]);

  const headings = extractHeadings(localizedBody);
  const title = localize(post.title, typedLocale);
  const excerpt = localize(post.excerpt, typedLocale);
  const readingTime = localize(post.readingTimeMinutes, typedLocale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    description: excerpt,
    datePublished: post.publishedAt,
    inLanguage: typedLocale,
    keywords: post.tags.join(", "),
    mainEntityOfPage: `${SITE_URL}/${typedLocale}/blog/${post.slug}`,
    author: {
      "@type": "Person",
      name: "Fahd Khalaf Raissa",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Person",
      name: "Fahd Khalaf Raissa",
      url: SITE_URL,
    },
    ...(post.coverImage ? { image: post.coverImage } : {}),
  };

  return (
    <article className="mx-auto max-w-6xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <SmartLink
        href="/blog"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backToBlog")}</span>
      </SmartLink>

      {/* Article Header */}
      <header className="mt-8 max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge
            label={localize(post.category.title, typedLocale)}
            accentColor={post.category.accentColor}
          />
          <span className="text-muted font-display inline-flex items-center gap-1.5 text-xs font-medium tabular-nums tracking-tight">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={post.publishedAt}>
              {formatPublishedDate(post.publishedAt, typedLocale)}
            </time>
          </span>
          <span className="text-muted font-display inline-flex items-center gap-1.5 text-xs font-medium tabular-nums tracking-tight">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("minRead", { minutes: readingTime })}</span>
          </span>
        </div>

        <h1 className="font-display text-foreground text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {title}
        </h1>

        <p className="text-muted text-base leading-relaxed sm:text-lg">
          {excerpt}
        </p>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="border-border-subtle bg-surface/80 text-muted rounded-md border px-2.5 py-1 font-sans text-[11px] font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* Optional Cover Image */}
      {post.coverImage && (
        <div className="border-border-strong bg-surface relative mt-10 aspect-[16/9] max-w-4xl overflow-hidden rounded-2xl border">
          <Image
            src={post.coverImage}
            alt={
              post.coverImageAlt
                ? localize(post.coverImageAlt, typedLocale)
                : title
            }
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 896px"
            className="object-cover"
          />
        </div>
      )}

      {/* Body + Sticky Table of Contents */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
        <div className="min-w-0 space-y-6">
          <TableOfContents
            headings={headings}
            title={t("tocTitle")}
            variant="mobile"
          />
          <div className="max-w-[68ch]">
            <PortableTextRenderer
              blocks={localizedBody}
              highlightedCodeMap={highlightedCodeMap}
            />
          </div>
        </div>

        <TableOfContents
          headings={headings}
          title={t("tocTitle")}
          variant="desktop"
        />
      </div>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section
          aria-labelledby="related-heading"
          className="border-border-subtle mt-20 border-t pt-10"
        >
          <h2
            id="related-heading"
            className="text-gold-text mb-5 font-sans text-xs font-semibold tracking-wide"
          >
            {t("relatedHeading")}
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {relatedPosts.map((related) => (
              <SpotlightCard
                key={related.id}
                className="group border-border-subtle bg-surface/85 hover:border-gold-core/45 rounded-2xl border backdrop-blur-sm"
              >
                <SmartLink
                  href={`/blog/${related.slug}`}
                  data-cursor="case"
                  className="focus-visible:ring-gold-bright relative z-10 flex h-full flex-col justify-between gap-4 rounded-2xl p-6 outline-none focus-visible:ring-2 focus-visible:outline-none"
                >
                  <div className="space-y-2.5">
                    <CategoryBadge
                      label={localize(related.category.title, typedLocale)}
                      accentColor={related.category.accentColor}
                    />
                    <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-[-0.025em] transition-colors">
                      {localize(related.title, typedLocale)}
                    </h3>
                    <p className="text-muted font-sans text-xs leading-relaxed">
                      {localize(related.excerpt, typedLocale)}
                    </p>
                  </div>

                  <div className="text-muted font-display flex items-center justify-between text-[11px] font-medium tabular-nums tracking-tight">
                    <span>
                      {t("minRead", {
                        minutes: localize(
                          related.readingTimeMinutes,
                          typedLocale
                        ),
                      })}
                    </span>
                    <ArrowUpRight
                      className="group-hover:text-gold-text h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </SmartLink>
              </SpotlightCard>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
