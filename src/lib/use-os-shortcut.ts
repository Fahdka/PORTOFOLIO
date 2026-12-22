"use client";

import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

function getIsMacSnapshot(): boolean {
  if (typeof navigator === "undefined") return false;
  const uaDataPlatform = (
    navigator as Navigator & { userAgentData?: { platform?: string } }
  ).userAgentData?.platform;
  const platform = uaDataPlatform || navigator.platform || navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function getServerSnapshot(): boolean {
  return false;
}

export function useIsMacOs(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    getIsMacSnapshot,
    getServerSnapshot
  );
}
