"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const POOL_SIZE = 4;
const BLOOM_HALF = 46;

function subscribeReducedMotion(onStoreChange: () => void) {
  const mq = window.matchMedia(REDUCED_MOTION_QUERY);
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getTapBloomEnabled() {
  return !window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

function TapBloomPool() {
  const nodesRef = useRef<Array<HTMLSpanElement | null>>([]);
  const indexRef = useRef(0);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "touch") return;

      const node = nodesRef.current[indexRef.current];
      indexRef.current = (indexRef.current + 1) % POOL_SIZE;
      if (!node) return;

      const tx = `${Math.round(event.clientX - BLOOM_HALF)}px`;
      const ty = `${Math.round(event.clientY - BLOOM_HALF)}px`;

      node.removeAttribute("data-active");
      node.style.setProperty("--tx", tx);
      node.style.setProperty("--ty", ty);
      // Force animation restart on next frame without reading layout properties
      window.requestAnimationFrame(() => {
        node.setAttribute("data-active", "true");
      });
    };

    window.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden select-none"
    >
      {Array.from({ length: POOL_SIZE }, (_, idx) => (
        <span
          key={idx}
          ref={(el) => {
            nodesRef.current[idx] = el;
          }}
          className="tap-bloom-ring"
        />
      ))}
    </div>
  );
}

export function TapBloom() {
  const enabled = useSyncExternalStore(
    subscribeReducedMotion,
    getTapBloomEnabled,
    getServerSnapshot
  );

  if (!enabled) return null;

  return <TapBloomPool />;
}
