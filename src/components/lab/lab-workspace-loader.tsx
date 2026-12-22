"use client";

import dynamic from "next/dynamic";

function LabSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="border-border-subtle bg-surface/70 h-11 w-80 max-w-full animate-pulse rounded-full border" />
        <div className="border-border-subtle bg-surface/70 h-10 w-48 max-w-full animate-pulse rounded-full border" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="border-border-subtle bg-surface/70 h-[440px] animate-pulse rounded-2xl border lg:col-span-2" />
        <div className="border-border-subtle bg-surface/70 h-[420px] animate-pulse rounded-2xl border" />
        <div className="border-border-subtle bg-surface/70 h-[420px] animate-pulse rounded-2xl border" />
      </div>
    </div>
  );
}

const LazyLabWorkspace = dynamic(
  () => import("./lab-workspace").then((mod) => mod.LabWorkspace),
  {
    ssr: false,
    loading: () => <LabSkeleton />,
  }
);

export function LabWorkspaceLoader() {
  return <LazyLabWorkspace />;
}
