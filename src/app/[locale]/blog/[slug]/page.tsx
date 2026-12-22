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
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { extractHeadings, formatPublishedDate } from "@/lib/blog-utils";
import {
  getBlogPostBySlug,
  getBlogPosts,
  getRelatedBlogPosts,
} from "@/lib/content";
import { highlightBlocksCodeMap } from "@/lib/shiki";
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
    <article className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 sm:pt-36">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Link
        href="/blog"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backToBlog")}</span>
      </Link>

      {/* Article Header */}
      <header className="mt-8 max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <CategoryBadge
            label={localize(post.category.title, typedLocale)}
            accentColor={post.category.accentColor}
          />
          <span className="text-muted inline-flex items-center gap-1.5 font-mono text-xs">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <time dateTime={post.publishedAt}>
              {formatPublishedDate(post.publishedAt, typedLocale)}
            </time>
          </span>
          <span className="text-muted inline-flex items-center gap-1.5 font-mono text-xs">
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
                className="border-border-subtle bg-surface/80 text-muted rounded-md border px-2.5 py-1 font-mono text-[11px]"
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
            className="text-gold-text mb-5 font-mono text-xs tracking-[0.12em] uppercase"
          >
            {t("relatedHeading")}
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            {relatedPosts.map((related) => (
              <Link
                key={related.id}
                href={`/blog/${related.slug}`}
                data-cursor="case"
                className="group border-border-subtle bg-surface/85 gold-border-shimmer focus-visible:ring-gold-bright flex flex-col justify-between gap-4 rounded-2xl border p-6 backdrop-blur-sm focus-visible:ring-2 focus-visible:outline-none"
              >
                <div className="space-y-2.5">
                  <CategoryBadge
                    label={localize(related.category.title, typedLocale)}
                    accentColor={related.category.accentColor}
                  />
                  <h3 className="font-display text-foreground group-hover:text-gold-text text-lg font-bold tracking-tight transition-colors">
                    {localize(related.title, typedLocale)}
                  </h3>
                  <p className="text-muted line-clamp-2 text-xs leading-relaxed">
                    {localize(related.excerpt, typedLocale)}
                  </p>
                </div>

                <div className="text-muted flex items-center justify-between font-mono text-[11px]">
                  <span>
                    {t("minRead", {
                      minutes: localize(related.readingTimeMinutes, typedLocale),
                    })}
                  </span>
                  <ArrowUpRight
                    className="group-hover:text-gold-text h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
