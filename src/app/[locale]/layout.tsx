import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ThemeProvider } from "@wrksz/themes/next";
import { AmbientBackground } from "@/components/layout/ambient-background";
import { CvModalProvider } from "@/components/cv/cv-modal-context";
import { CommandPaletteProvider } from "@/components/layout/command-palette-context";
import { Footer } from "@/components/layout/footer";
import { IconProvider } from "@/components/layout/icon-provider";
import { MobileBottomDock } from "@/components/layout/mobile-bottom-dock";
import { Navbar } from "@/components/layout/navbar";
import { ScrollProgressBar } from "@/components/layout/scroll-progress-bar";
import { CustomCursor } from "@/components/motion/custom-cursor";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { TapBloom } from "@/components/motion/tap-bloom";
import { getBlogPosts, getProjects, getSiteSettings } from "@/lib/content";
import { sanitizeHttpUrl } from "@/lib/media-embed";
import { safeJsonLd } from "@/lib/sanitize";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";
import {
  localize,
  type CommandPostItem,
  type CommandProjectItem,
} from "@/types/portfolio";
import "../globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://fahdka.my.id";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type LocaleLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: Omit<LocaleLayoutProps, "children">): Promise<Metadata> {
  const { locale } = await params;
  const resolvedLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({
    locale: resolvedLocale,
    namespace: "Metadata",
  });

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: "%s | Fahd Khalaf Raissa",
    },
    description: t("description"),
    alternates: {
      canonical: `/${resolvedLocale}`,
      languages: {
        en: "/en",
        id: "/id",
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${SITE_URL}/${resolvedLocale}`,
      siteName: "fahdka.my.id",
      locale: t("ogLocale"),
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [siteSettings, projects, posts] = await Promise.all([
    getSiteSettings(),
    getProjects(),
    getBlogPosts(),
  ]);

  const commandProjects: CommandProjectItem[] = projects.map((project) => ({
    slug: project.slug,
    indexNumber: project.indexNumber,
    title: localize(project.title, locale),
    tagline: localize(project.tagline, locale),
  }));

  const commandPosts: CommandPostItem[] = posts.map((post) => ({
    slug: post.slug,
    title: localize(post.title, locale),
    categoryTitle: localize(post.category.title, locale),
    readingTime: localize(post.readingTimeMinutes, locale),
  }));

  const showWhatsapp =
    siteSettings.showWhatsappButton &&
    process.env.ENABLE_WHATSAPP_BUTTON !== "false";

  const rawCvUrl =
    locale === "id"
      ? (siteSettings.cvFileIdUrl ?? siteSettings.cvFileEnUrl)
      : (siteSettings.cvFileEnUrl ?? siteSettings.cvFileIdUrl);
  const publicCvUrl = sanitizeHttpUrl(rawCvUrl);

  const emailAt = siteSettings.showPublicEmail
    ? (siteSettings.publicEmail?.indexOf("@") ?? -1)
    : -1;
  const emailLocal =
    siteSettings.showPublicEmail && siteSettings.publicEmail && emailAt > 0
      ? siteSettings.publicEmail.slice(0, emailAt)
      : undefined;
  const emailDomain =
    siteSettings.showPublicEmail &&
    siteSettings.publicEmail &&
    emailAt > 0 &&
    emailAt < siteSettings.publicEmail.length - 1
      ? siteSettings.publicEmail.slice(emailAt + 1)
      : undefined;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        name: siteSettings.ownerName,
        url: SITE_URL,
        jobTitle: "Full-Stack Product Engineer",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Batam",
          addressCountry: "ID",
        },
        sameAs: siteSettings.socialLinks.map((link) => link.url),
      },
      {
        "@type": "WebSite",
        name: "fahdka.my.id",
        url: SITE_URL,
        inLanguage: ["en", "id"],
      },
    ],
  };

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        plusJakartaSans.variable,
        inter.variable,
        jetbrainsMono.variable
      )}
    >
      <body className="antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
        />
        <NextIntlClientProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <IconProvider>
              <SmoothScroll>
                <CvModalProvider>
                  <CommandPaletteProvider
                    projects={commandProjects}
                    posts={commandPosts}
                    showWhatsapp={showWhatsapp}
                    showPublicEmail={siteSettings.showPublicEmail}
                    showCvButton={siteSettings.showCvButton}
                    publicCvUrl={publicCvUrl}
                    emailLocal={emailLocal}
                    emailDomain={emailDomain}
                  >
                    <AmbientBackground />
                    <ScrollProgressBar />
                    <CustomCursor />
                    <TapBloom />
                    <Navbar />
                    <div className="flex min-h-screen flex-col pb-24 md:pb-0">
                      <main className="flex-1">{children}</main>
                      <Footer
                        ownerName={siteSettings.ownerName}
                        location={localize(siteSettings.location, locale)}
                      />
                    </div>
                    <MobileBottomDock />
                  </CommandPaletteProvider>
                </CvModalProvider>
              </SmoothScroll>
            </IconProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
