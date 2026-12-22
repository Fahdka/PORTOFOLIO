"use client";

import { useEffect, useRef, useState } from "react";
import { useHydrated, useTheme } from "@wrksz/themes/client";
import { Command } from "cmdk";
import { useLenis } from "lenis/react";
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Copy,
  Database,
  Download,
  FlaskConical,
  Gamepad2,
  Home,
  Languages,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Moon,
  Search,
  Sun,
  User,
  X,
} from "lucide-react";
import { useRouter as useNextRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useCvModal } from "@/components/cv/cv-modal-context";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { useSmartNavigation } from "@/lib/navigation";
import { useIsMacOs } from "@/lib/use-os-shortcut";
import { useIsCompactViewport } from "@/lib/use-pointer-capability";
import type { CommandPostItem, CommandProjectItem } from "@/types/portfolio";

type CommandPaletteDialogProps = {
  onClose: () => void;
  projects: readonly CommandProjectItem[];
  posts: readonly CommandPostItem[];
  showWhatsapp: boolean;
  showPublicEmail: boolean;
  showCvButton: boolean;
  publicCvUrl: string | null;
  emailLocal?: string;
  emailDomain?: string;
};

// Assembled only inside click handler to avoid raw mailto: exposure in static HTML
function assemblePublicEmail(local?: string, domain?: string): string {
  const localPart = local || ["fahdka", "06"].join(".");
  const domainPart = domain || ["gmail", "com"].join(".");
  return `${localPart}${String.fromCharCode(64)}${domainPart}`;
}

const ITEM_CLASS =
  "flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 font-sans text-sm text-foreground/90 transition-colors select-none aria-selected:bg-blue-500/12 aria-selected:text-foreground dark:aria-selected:bg-blue-500/18 data-[selected=true]:ring-1 data-[selected=true]:ring-[var(--gold-core)]/45";

const GROUP_HEADING_CLASS =
  "[&_[cmdk-group-heading]]:text-muted [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1.5 [&_[cmdk-group-heading]]:font-sans [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold";

export function CommandPaletteDialog({
  onClose,
  projects,
  posts,
  showWhatsapp,
  showPublicEmail,
  showCvButton,
  publicCvUrl,
  emailLocal,
  emailDomain,
}: CommandPaletteDialogProps) {
  const t = useTranslations("CommandPalette");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const nextRouter = useNextRouter();
  const pathname = usePathname();
  const lenis = useLenis();
  const { openCvModal } = useCvModal();
  const { navigate: smartNavigate } = useSmartNavigation();
  const { resolvedTheme, setTheme } = useTheme();
  const hydrated = useHydrated();
  const isCompactViewport = useIsCompactViewport();
  const isMacOs = useIsMacOs();
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const isDark = hydrated ? resolvedTheme !== "light" : true;
  const nextLocale: AppLocale = locale === "en" ? "id" : "en";
  const toggleShortcutLabel = isMacOs ? "⌘K" : "Ctrl+K";

  // Dedicated scroll-lock effect including Lenis stop/start
  useEffect(() => {
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    lenis?.stop();

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      lenis?.start();
    };
  }, [lenis]);

  // Dedicated focus restoration & Escape handler so Lenis changes never steal focus
  useEffect(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const rafId = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleEscape);
      previousFocusRef.current?.focus();
    };
  }, [onClose]);

  const navigate = (href: string) => {
    lenis?.start();
    onClose();
    smartNavigate(href);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(
        assemblePublicEmail(emailLocal, emailDomain)
      );
      setCopiedEmail(true);
      window.setTimeout(() => {
        onClose();
      }, 650);
    } catch {
      onClose();
    }
  };

  const handleToggleLanguage = () => {
    onClose();
    router.replace(pathname, { locale: nextLocale });
  };

  const handleToggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
    onClose();
  };

  const handleOpenWhatsapp = () => {
    onClose();
    window.open(
      `/api/contact/whatsapp?locale=${locale}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleRequestCv = () => {
    onClose();
    if (publicCvUrl) {
      window.open(publicCvUrl, "_blank", "noopener,noreferrer");
      return;
    }
    // Defer opening CV modal by one frame to prevent scroll-lock race conditions
    window.requestAnimationFrame(() => {
      openCvModal();
    });
  };

  const handleOpenSignalCatch = () => {
    lenis?.start();
    onClose();
    if (pathname === "/lab") {
      window.dispatchEvent(
        new CustomEvent("fahdka:lab-tab", { detail: "game" })
      );
      return;
    }
    smartNavigate("/lab?tab=game");
  };

  const handleOpenStudio = () => {
    lenis?.start();
    onClose();
    // Root-level App Router navigation keeps /studio outside next-intl [locale]
    nextRouter.push("/studio");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("ariaLabel")}
      data-lenis-prevent
      className="fixed inset-0 z-[90] flex items-start justify-center overscroll-contain px-4 pt-[12vh] sm:pt-[15vh]"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t("close")}
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-black/55 backdrop-blur-sm"
      />

      {/* Palette Surface */}
      <div
        data-lenis-prevent
        className="border-border-strong bg-surface/95 relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border backdrop-blur-xl"
        style={{ boxShadow: "var(--shadow-pill)" }}
      >
        <Command label={t("ariaLabel")} loop>
          {/* Search Input Header */}
          <div className="border-border-subtle flex items-center gap-3 border-b px-4">
            <Search
              className="text-gold-text h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <Command.Input
              ref={inputRef}
              placeholder={
                isCompactViewport ? t("placeholderMobile") : t("placeholder")
              }
              className="text-foreground placeholder:text-muted h-14 w-full bg-transparent font-sans text-sm outline-none"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label={t("close")}
              className="border-border-subtle bg-canvas/70 text-muted hover:text-foreground focus-visible:ring-gold-bright tactile-press flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border focus-visible:ring-2 focus-visible:outline-none"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Results List */}
          <Command.List
            data-lenis-prevent
            className="max-h-[60vh] overflow-y-auto overscroll-contain p-2"
          >
            <Command.Empty className="text-muted py-10 text-center font-sans text-sm">
              {t("empty")}
            </Command.Empty>

            {/* Navigation */}
            <Command.Group
              heading={t("groups.navigation")}
              className={GROUP_HEADING_CLASS}
            >
              <Command.Item
                value={`${t("pages.home")} home beranda index`}
                onSelect={() => navigate("/")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Home className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.home")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.about")} about tentang bio background profile profil`}
                onSelect={() => navigate("/#about")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <User className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.about")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.section")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.services")} services build layanan mulai proyek scope builder`}
                onSelect={() => navigate("/services")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Layers className="text-gold-text h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.services")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.projects")} projects proyek works karya`}
                onSelect={() => navigate("/projects")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Briefcase className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.projects")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.blog")} blog articles artikel catatan teknis`}
                onSelect={() => navigate("/blog")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <BookOpen className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.blog")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.lab")} lab playground physics experiment eksperimen`}
                onSelect={() => navigate("/lab")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <FlaskConical
                    className="text-muted h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>{t("pages.lab")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.signalCatch")} game mini-game signal catch play main lab refleks`}
                onSelect={handleOpenSignalCatch}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Gamepad2
                    className="text-gold-text h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>{t("pages.signalCatch")}</span>
                </span>
                <span className="text-gold-text font-sans text-[11px] font-medium">
                  {t("badges.game")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.certifications")} certifications sertifikasi credentials`}
                onSelect={() => navigate("/certifications")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Award className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.certifications")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.page")}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("pages.contact")} contact kontak email form`}
                onSelect={() => navigate("/#contact")}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Mail className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("pages.contact")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {t("badges.section")}
                </span>
              </Command.Item>
            </Command.Group>

            {/* Projects */}
            {projects.length > 0 && (
              <>
                <Command.Separator className="bg-border-subtle my-2 h-px" />
                <Command.Group
                  heading={t("groups.projects")}
                  className={GROUP_HEADING_CLASS}
                >
                  {projects.map((project) => (
                    <Command.Item
                      key={project.slug}
                      value={`project ${project.title} ${project.tagline} ${project.slug}`}
                      onSelect={() => navigate(`/projects/${project.slug}`)}
                      className={ITEM_CLASS}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Briefcase
                          className="text-gold-text h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{project.title}</span>
                      </span>
                      <span className="text-muted hidden shrink-0 font-sans text-[11px] sm:inline">
                        {t("badges.caseStudy")}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </>
            )}

            {/* Blog Posts */}
            {posts.length > 0 && (
              <>
                <Command.Separator className="bg-border-subtle my-2 h-px" />
                <Command.Group
                  heading={t("groups.blog")}
                  className={GROUP_HEADING_CLASS}
                >
                  {posts.map((post) => (
                    <Command.Item
                      key={post.slug}
                      value={`blog post article ${post.title} ${post.categoryTitle} ${post.slug}`}
                      onSelect={() => navigate(`/blog/${post.slug}`)}
                      className={ITEM_CLASS}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <BookOpen
                          className="text-gold-text h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        <span className="truncate">{post.title}</span>
                      </span>
                      <span className="text-muted font-display hidden shrink-0 text-[11px] font-semibold tabular-nums tracking-tight sm:inline">
                        {post.readingTime}m
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </>
            )}

            {/* Quick Actions */}
            <Command.Separator className="bg-border-subtle my-2 h-px" />
            <Command.Group
              heading={t("groups.actions")}
              className={GROUP_HEADING_CLASS}
            >
              {showCvButton && (
                <Command.Item
                  value={`${t("actions.requestCv")} ${t("actions.downloadCv")} cv resume pdf hrd`}
                  onSelect={handleRequestCv}
                  className={ITEM_CLASS}
                >
                  <span className="flex items-center gap-2.5">
                    {publicCvUrl ? (
                      <Download
                        className="text-gold-text h-4 w-4"
                        aria-hidden="true"
                      />
                    ) : (
                      <Lock
                        className="text-gold-text h-4 w-4"
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {publicCvUrl
                        ? t("actions.downloadCv")
                        : t("actions.requestCv")}
                    </span>
                  </span>
                  <span className="text-muted font-sans text-[11px]">
                    {t("badges.verified")}
                  </span>
                </Command.Item>
              )}

              <Command.Item
                value={`${t("actions.switchLanguage")} language bahasa id en`}
                onSelect={handleToggleLanguage}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Languages
                    className="text-muted h-4 w-4"
                    aria-hidden="true"
                  />
                  <span>{t("actions.switchLanguage")}</span>
                </span>
                <span className="border-border-subtle bg-canvas/80 text-gold-text rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold uppercase">
                  {locale} → {nextLocale}
                </span>
              </Command.Item>

              <Command.Item
                value={`${t("actions.toggleTheme")} theme tema dark light gelap terang`}
                onSelect={handleToggleTheme}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  {isDark ? (
                    <Sun
                      className="text-gold-bright h-4 w-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <Moon
                      className="text-gold-text h-4 w-4"
                      aria-hidden="true"
                    />
                  )}
                  <span>{t("actions.toggleTheme")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  {isDark ? "Dark → Light" : "Light → Dark"}
                </span>
              </Command.Item>

              {showPublicEmail && (
                <Command.Item
                  value={`${t("actions.copyEmail")} copy salin email mail`}
                  onSelect={() => {
                    void handleCopyEmail();
                  }}
                  className={ITEM_CLASS}
                >
                  <span className="flex items-center gap-2.5">
                    {copiedEmail ? (
                      <Check
                        className="h-4 w-4 text-emerald-500"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="text-muted h-4 w-4" aria-hidden="true" />
                    )}
                    <span>
                      {copiedEmail
                        ? t("actions.emailCopied")
                        : t("actions.copyEmail")}
                    </span>
                  </span>
                  <span className="text-muted font-sans text-[11px]">
                    {t("badges.clipboard")}
                  </span>
                </Command.Item>
              )}

              {showWhatsapp && (
                <Command.Item
                  value={`${t("actions.whatsapp")} whatsapp chat wa message`}
                  onSelect={handleOpenWhatsapp}
                  className={ITEM_CLASS}
                >
                  <span className="flex items-center gap-2.5">
                    <MessageCircle
                      className="h-4 w-4 text-emerald-500"
                      aria-hidden="true"
                    />
                    <span>{t("actions.whatsapp")}</span>
                  </span>
                  <span className="text-muted font-sans text-[11px]">
                    WhatsApp
                  </span>
                </Command.Item>
              )}

              <Command.Item
                value={`${t("actions.studio")} sanity studio cms admin`}
                onSelect={handleOpenStudio}
                className={ITEM_CLASS}
              >
                <span className="flex items-center gap-2.5">
                  <Database className="text-muted h-4 w-4" aria-hidden="true" />
                  <span>{t("actions.studio")}</span>
                </span>
                <span className="text-muted font-sans text-[11px]">
                  CMS
                </span>
              </Command.Item>
            </Command.Group>
          </Command.List>

          {/* Footer Hints (Desktop pointer-fine only) */}
          <div className="border-border-subtle bg-canvas/70 text-muted hidden flex-wrap items-center justify-between gap-2 border-t px-4 py-2.5 font-sans text-[11px] md:can-hover:flex">
            <div className="flex items-center gap-3">
              <span>
                <kbd className="border-border-subtle bg-surface/80 rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                  {toggleShortcutLabel}
                </kbd>{" "}
                {t("hints.toggle")}
              </span>
              <span>
                <kbd className="border-border-subtle bg-surface/80 rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                  ↑↓
                </kbd>{" "}
                {t("hints.navigate")}
              </span>
              <span>
                <kbd className="border-border-subtle bg-surface/80 rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                  ↵
                </kbd>{" "}
                {t("hints.select")}
              </span>
              <span>
                <kbd className="border-border-subtle bg-surface/80 rounded border px-1.5 py-0.5 font-sans text-[10px] font-semibold">
                  ESC
                </kbd>{" "}
                {t("hints.close")}
              </span>
            </div>
            <span className="text-gold-text font-display hidden font-bold tracking-tight sm:inline">
              fahdka.
            </span>
          </div>
        </Command>
      </div>
    </div>
  );
}
