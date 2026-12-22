"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "@/i18n/navigation";
import {
  getLockedActiveSection,
  subscribeNavIntent,
  type ActiveNavSection,
} from "@/lib/navigation";

export type { ActiveNavSection };

const SECTION_IDS = [
  "works",
  "about",
  "experience",
  "certifications",
  "contact",
] as const;

function mapSectionToNav(id: string): ActiveNavSection {
  if (id === "works") return "works";
  if (id === "about" || id === "experience") return "about";
  if (id === "certifications") return "certifications";
  if (id === "contact") return "contact";
  return "home";
}

function resolveRouteSection(pathname: string): ActiveNavSection {
  if (pathname.startsWith("/projects")) return "works";
  if (pathname.startsWith("/services")) return "services";
  if (pathname.startsWith("/blog")) return "blog";
  if (pathname.startsWith("/lab")) return "lab";
  if (pathname.startsWith("/certifications")) return "certifications";
  return null;
}

function resolveSectionAtViewport(): ActiveNavSection {
  if (typeof window === "undefined") return "home";

  if (window.scrollY < 240) {
    return "home";
  }

  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll > 0 && window.scrollY >= maxScroll - 48) {
    return "contact";
  }

  let currentId: string | null = null;
  for (const id of SECTION_IDS) {
    const element = document.getElementById(id);
    if (!element) continue;
    const top = element.getBoundingClientRect().top;
    if (top <= 180) {
      currentId = id;
    }
  }

  return currentId ? mapSectionToNav(currentId) : "home";
}

function getLockedServerSnapshot(): ActiveNavSection {
  return null;
}

export function useActiveSection(): ActiveNavSection {
  const pathname = usePathname();
  const [scrollSection, setScrollSection] = useState<ActiveNavSection>("home");

  const lockedSection = useSyncExternalStore(
    subscribeNavIntent,
    getLockedActiveSection,
    getLockedServerSnapshot
  );

  const routeSection = resolveRouteSection(pathname);

  useEffect(() => {
    if (pathname !== "/") return;

    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      const next = resolveSectionAtViewport();
      setScrollSection((prev) => (prev === next ? prev : next));
    };

    const scheduleUpdate = () => {
      if (rafId === 0) {
        rafId = window.requestAnimationFrame(updateFromScroll);
      }
    };

    // Sync immediately once on scroll spy unlock (inside store callback, not effect body)
    const unsubscribeIntent = subscribeNavIntent(() => {
      if (getLockedActiveSection() === null) {
        scheduleUpdate();
      }
    });

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    scheduleUpdate();

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      unsubscribeIntent();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [pathname]);

  if (routeSection !== null) {
    return routeSection;
  }

  if (lockedSection !== null) {
    return lockedSection;
  }

  return pathname === "/" ? scrollSection : null;
}
