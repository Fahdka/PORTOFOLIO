"use client";

import { useSyncExternalStore } from "react";

const CAN_HOVER_QUERY = "(hover: hover) and (pointer: fine)";
const COMPACT_VIEWPORT_QUERY = "(max-width: 639px)";

function subscribeQuery(query: string) {
  return (onStoreChange: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", onStoreChange);
    return () => mq.removeEventListener("change", onStoreChange);
  };
}

const subscribeCanHover = subscribeQuery(CAN_HOVER_QUERY);
const subscribeCompactViewport = subscribeQuery(COMPACT_VIEWPORT_QUERY);

function getCanHoverSnapshot(): boolean {
  return window.matchMedia(CAN_HOVER_QUERY).matches;
}

function getCompactViewportSnapshot(): boolean {
  return window.matchMedia(COMPACT_VIEWPORT_QUERY).matches;
}

function getServerFalse(): boolean {
  return false;
}

export function useCanHover(): boolean {
  return useSyncExternalStore(
    subscribeCanHover,
    getCanHoverSnapshot,
    getServerFalse
  );
}

export function useIsCompactViewport(): boolean {
  return useSyncExternalStore(
    subscribeCompactViewport,
    getCompactViewportSnapshot,
    getServerFalse
  );
}
