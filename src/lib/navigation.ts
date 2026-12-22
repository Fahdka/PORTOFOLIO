"use client";

import { useCallback, type MouseEvent } from "react";
import type Lenis from "lenis";
import { useLenis } from "lenis/react";
import { usePathname, useRouter } from "@/i18n/navigation";

export const NAV_CONTENT_CLEARANCE = 108;

export type ActiveNavSection =
  | "home"
  | "works"
  | "services"
  | "about"
  | "blog"
  | "lab"
  | "contact"
  | "certifications"
  | null;

let pendingScrollTarget: string | null = null;
let lockedSection: ActiveNavSection = null;
let lockTimeoutId: number | null = null;
const navIntentListeners = new Set<() => void>();

function notifyNavIntentListeners(): void {
  for (const listener of navIntentListeners) {
    listener();
  }
}

export function subscribeNavIntent(listener: () => void): () => void {
  navIntentListeners.add(listener);
  return () => {
    navIntentListeners.delete(listener);
  };
}

export function getLockedActiveSection(): ActiveNavSection {
  return lockedSection;
}

export function lockActiveSection(
  section: ActiveNavSection,
  durationMs: number = 780
): void {
  if (typeof window === "undefined") return;

  if (lockTimeoutId !== null) {
    window.clearTimeout(lockTimeoutId);
    lockTimeoutId = null;
  }

  lockedSection = section;
  notifyNavIntentListeners();

  if (section !== null) {
    lockTimeoutId = window.setTimeout(() => {
      lockTimeoutId = null;
      lockedSection = null;
      notifyNavIntentListeners();
    }, durationMs);
  }
}

export function resolveHrefSection(href: string): ActiveNavSection {
  const normalized = href.trim() || "/";

  if (normalized === "/" || normalized === "/#") return "home";
  if (normalized.startsWith("/#works") || normalized === "#works") return "works";
  if (normalized.startsWith("/projects")) return "works";
  if (normalized.startsWith("/services")) return "services";
  if (
    normalized.startsWith("/#about") ||
    normalized === "#about" ||
    normalized.startsWith("/#experience") ||
    normalized === "#experience"
  ) {
    return "about";
  }
  if (normalized.startsWith("/blog")) return "blog";
  if (normalized.startsWith("/lab")) return "lab";
  if (
    normalized.startsWith("/#certifications") ||
    normalized === "#certifications" ||
    normalized.startsWith("/certifications")
  ) {
    return "certifications";
  }
  if (normalized.startsWith("/#contact") || normalized === "#contact") {
    return "contact";
  }
  return null;
}

export function setPendingScrollTarget(target: string | null): void {
  pendingScrollTarget = target;
}

export function consumePendingScrollTarget(): string | null {
  const target = pendingScrollTarget;
  pendingScrollTarget = null;
  return target;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function computeAnchorOffset(
  element: HTMLElement,
  clearance: number = NAV_CONTENT_CLEARANCE
): number {
  const paddingTop =
    Number.parseFloat(window.getComputedStyle(element).paddingTop) || 0;
  return paddingTop - clearance;
}

export function scrollToTop(lenis?: Lenis | null): void {
  if (typeof window === "undefined") return;

  if (window.location.hash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`
    );
  }

  const reduced = prefersReducedMotion();

  if (lenis) {
    lenis.start();
    lenis.resize();
    lenis.scrollTo(0, { immediate: reduced, force: true });
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: reduced ? "auto" : "smooth",
  });
}

export function scrollToAnchor(
  id: string,
  lenis?: Lenis | null,
  customOffset?: number
): boolean {
  if (typeof window === "undefined") return false;

  const cleanId = id.replace(/^#/, "");
  if (!cleanId) {
    scrollToTop(lenis);
    return true;
  }

  const element = document.getElementById(cleanId);
  if (!element) {
    return false;
  }

  const nextHash = `#${cleanId}`;
  if (window.location.hash !== nextHash) {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}${nextHash}`
    );
  }

  const offset =
    customOffset !== undefined ? customOffset : computeAnchorOffset(element);
  const reduced = prefersReducedMotion();

  if (lenis) {
    lenis.start();
    lenis.resize();
    lenis.scrollTo(element, { offset, immediate: reduced, force: true });
    return true;
  }

  const top = Math.max(
    0,
    element.getBoundingClientRect().top + window.scrollY + offset
  );
  window.scrollTo({
    top,
    behavior: reduced ? "auto" : "smooth",
  });
  return true;
}

export function useSmartNavigation() {
  const lenis = useLenis();
  const pathname = usePathname();
  const router = useRouter();

  const navigate = useCallback(
    (href: string) => {
      const normalized = href === "" ? "/" : href;
      const targetSection = resolveHrefSection(normalized);

      if (targetSection !== null) {
        lockActiveSection(targetSection, 780);
      }

      if (normalized === "/") {
        if (pathname === "/") {
          scrollToTop(lenis);
        } else {
          setPendingScrollTarget("top");
          router.push("/", { scroll: false });
        }
        return;
      }

      if (normalized.startsWith("#")) {
        scrollToAnchor(normalized.slice(1), lenis);
        return;
      }

      const hashIndex = normalized.indexOf("#");
      if (hashIndex !== -1) {
        const rawPath = normalized.slice(0, hashIndex);
        const hashId = normalized.slice(hashIndex + 1);
        const targetPath = rawPath || "/";

        if (pathname === targetPath) {
          scrollToAnchor(hashId, lenis);
        } else {
          setPendingScrollTarget(hashId || "top");
          router.push(normalized, { scroll: false });
        }
        return;
      }

      if (pathname === normalized) {
        scrollToTop(lenis);
        return;
      }

      setPendingScrollTarget("top");
      router.push(normalized, { scroll: false });
    },
    [lenis, pathname, router]
  );

  const handleLinkClick = useCallback(
    (href: string, onClick?: (event: MouseEvent<HTMLAnchorElement>) => void) =>
      (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);

        if (
          event.defaultPrevented ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0
        ) {
          return;
        }

        event.preventDefault();
        navigate(href);

        // Remove pointer-triggered focus ring so active pill remains unambiguous; keyboard :focus-visible stays intact
        if (event.detail > 0) {
          event.currentTarget.blur();
        }
      },
    [navigate]
  );

  return { navigate, handleLinkClick, lenis, pathname };
}
