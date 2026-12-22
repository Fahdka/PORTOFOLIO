"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

type SpotlightCardProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "article";
  tilt?: boolean;
  style?: CSSProperties;
};

const MAX_TILT_DEG = 3.5;

export function SpotlightCard({
  children,
  className,
  as = "div",
  tilt = false,
  style,
}: SpotlightCardProps) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rafRef = useRef<number>(0);
  const coordsRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const tiltEnabledRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (rafRef.current !== 0) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const scheduleUpdate = (opacity: string) => {
    if (rafRef.current !== 0) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = 0;
      const el = cardRef.current;
      if (!el) return;
      el.style.setProperty("--mx", `${coordsRef.current.x}px`);
      el.style.setProperty("--my", `${coordsRef.current.y}px`);
      el.style.setProperty("--spot-opacity", opacity);

      if (tiltEnabledRef.current && rectRef.current) {
        const w = Math.max(1, rectRef.current.width);
        const h = Math.max(1, rectRef.current.height);
        const nx = Math.min(1, Math.max(0, coordsRef.current.x / w));
        const ny = Math.min(1, Math.max(0, coordsRef.current.y / h));
        const rx = (0.5 - ny) * (MAX_TILT_DEG * 2);
        const ry = (nx - 0.5) * (MAX_TILT_DEG * 2);
        el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translate3d(0, -2px, 0)`;
      }
    });
  };

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    rectRef.current = el.getBoundingClientRect();
    tiltEnabledRef.current = tilt && event.pointerType === "mouse";
    coordsRef.current = {
      x: event.clientX - rectRef.current.left,
      y: event.clientY - rectRef.current.top,
    };
    scheduleUpdate("1");
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || event.pointerType === "touch") return;
    const el = cardRef.current;
    if (!el) return;
    const rect = rectRef.current ?? el.getBoundingClientRect();
    rectRef.current = rect;
    tiltEnabledRef.current = tilt && event.pointerType === "mouse";
    coordsRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    scheduleUpdate("1");
  };

  const handlePointerLeave = () => {
    rectRef.current = null;
    tiltEnabledRef.current = false;
    if (rafRef.current !== 0) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--spot-opacity", "0");
    if (tilt) {
      el.style.transform = "";
    }
  };

  const sharedClass = cn(
    "spotlight-card active:scale-[0.985]",
    !tilt && "hover:-translate-y-0.5",
    tilt && "will-change-transform",
    className
  );

  if (as === "article") {
    return (
      <article
        ref={cardRef}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={sharedClass}
        style={style}
      >
        <span aria-hidden="true" className="spotlight-card-surface" />
        <span aria-hidden="true" className="spotlight-card-border" />
        {children}
      </article>
    );
  }

  return (
    <div
      ref={cardRef}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={sharedClass}
      style={style}
    >
      <span aria-hidden="true" className="spotlight-card-surface" />
      <span aria-hidden="true" className="spotlight-card-border" />
      {children}
    </div>
  );
}
