"use client";

import type { ExperienceCategory } from "@/types/portfolio";

export type ExperienceFilterValue = "all" | ExperienceCategory;

export const EXPERIENCE_TAB_EVENT = "fahdka:experience-tab";

let pendingExperienceTab: ExperienceFilterValue | null = null;

export function dispatchExperienceTab(tab: ExperienceFilterValue): void {
  pendingExperienceTab = tab;
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<ExperienceFilterValue>(EXPERIENCE_TAB_EVENT, {
      detail: tab,
    })
  );
}

export function consumePendingExperienceTab(): ExperienceFilterValue | null {
  const next = pendingExperienceTab;
  pendingExperienceTab = null;
  return next;
}
