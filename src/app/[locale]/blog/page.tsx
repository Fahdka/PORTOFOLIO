import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { BlogIndexClient } from "@/components/blog/blog-index-client";
import { SmartLink } from "@/components/layout/smart-link";
import type { AppLocale } from "@/i18n/routing";
import { getBlogCategories, getBlogPosts } from "@/lib/content";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";

type BlogPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Blog" });

  return {
    title: `${t("heading")} — Fahd Khalaf Raissa`,
    description: t("subtitle"),
    alternates: {
      canonical: `/${locale}/blog`,
      languages: {
        en: "/en/blog",
        id: "/id/blog",
      },
    },
    openGraph: {
      title: `${t("heading")} — Fahd Khalaf Raissa`,
      description: t("subtitle"),
      url: `${SITE_URL}/${locale}/blog`,
      type: "website",
    },
  };
}

export default async function BlogIndexPage({ params }: BlogPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const typedLocale = locale as AppLocale;

  const [t, posts, categories] = await Promise.all([
    getTranslations("Blog"),
    getBlogPosts(),
    getBlogCategories(),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-24 pb-16 sm:px-6 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24">
      <SmartLink
        href="/"
        data-cursor="pointer"
        className="text-muted hover:text-gold-text focus-visible:ring-gold-bright inline-flex items-center gap-2 rounded-full font-sans text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t("backHome")}</span>
      </SmartLink>

      <header className="mt-6 mb-10 space-y-3">
        <span className="text-gold-text font-sans text-xs font-semibold tracking-wide">
          {t("eyebrow")}
        </span>
        <h1 className="font-display text-foreground text-4xl font-extrabold tracking-[-0.03em] sm:text-5xl">
          {t("heading")}
        </h1>
        <p className="text-muted max-w-[65ch] font-sans text-base leading-relaxed">
          {t("subtitle")}
        </p>
      </header>

      <BlogIndexClient
        posts={posts}
        categories={categories}
        locale={typedLocale}
      />
    </div>
  );
}
