export function ProjectDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto max-w-5xl px-4 pt-28 pb-24 sm:px-6 md:pt-32"
    >
      {/* Back link placeholder */}
      <div className="bg-surface/70 h-4 w-28 animate-pulse rounded-full" />

      {/* Header placeholder */}
      <div className="mt-8 space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-surface/70 h-6 w-32 animate-pulse rounded-full" />
          <div className="bg-surface/70 h-6 w-28 animate-pulse rounded-full" />
        </div>

        <div className="space-y-4">
          <div className="space-y-3">
            <div className="bg-surface/70 h-9 w-full animate-pulse rounded-lg sm:h-12" />
            <div className="bg-surface/70 h-9 w-2/3 animate-pulse rounded-lg sm:h-12" />
          </div>
          <div className="max-w-3xl space-y-2">
            <div className="bg-surface/70 h-5 w-full animate-pulse rounded" />
            <div className="bg-surface/70 h-5 w-4/5 animate-pulse rounded" />
          </div>
        </div>

        {/* Meta grid placeholder */}
        <div className="border-border-subtle bg-surface/70 grid gap-4 rounded-2xl border p-5 sm:grid-cols-3 sm:p-6">
          <div className="space-y-2">
            <div className="bg-canvas/70 h-3 w-16 animate-pulse rounded" />
            <div className="bg-canvas/70 h-4 w-32 animate-pulse rounded" />
          </div>
          <div className="space-y-2">
            <div className="bg-canvas/70 h-3 w-16 animate-pulse rounded" />
            <div className="bg-canvas/70 h-4 w-28 animate-pulse rounded" />
          </div>
          <div className="space-y-2">
            <div className="bg-canvas/70 h-3 w-16 animate-pulse rounded" />
            <div className="bg-canvas/70 h-4 w-16 animate-pulse rounded" />
          </div>
        </div>

        {/* Action pill placeholder */}
        <div className="bg-surface/70 h-11 w-40 animate-pulse rounded-full" />
      </div>

      {/* Metrics placeholder */}
      <div className="mt-12 space-y-4">
        <div className="bg-surface/70 h-4 w-36 animate-pulse rounded" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-border-subtle bg-surface/70 h-[104px] animate-pulse rounded-2xl border" />
          <div className="border-border-subtle bg-surface/70 h-[104px] animate-pulse rounded-2xl border" />
          <div className="border-border-subtle bg-surface/70 h-[104px] animate-pulse rounded-2xl border" />
          <div className="border-border-subtle bg-surface/70 h-[104px] animate-pulse rounded-2xl border" />
        </div>
      </div>

      {/* Visual preview placeholder */}
      <div className="border-border-subtle bg-surface/70 mt-12 aspect-[16/9] w-full animate-pulse rounded-2xl border" />
    </div>
  );
}
