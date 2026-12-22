export function BlogPostSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className="mx-auto max-w-6xl px-4 pt-28 pb-24 sm:px-6 md:pt-32"
    >
      {/* Back link placeholder */}
      <div className="bg-surface/70 h-4 w-28 animate-pulse rounded-full" />

      {/* Article header placeholder */}
      <div className="mt-8 max-w-4xl space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="bg-surface/70 h-6 w-24 animate-pulse rounded-full" />
          <div className="bg-surface/70 h-4 w-28 animate-pulse rounded-full" />
          <div className="bg-surface/70 h-4 w-20 animate-pulse rounded-full" />
        </div>

        <div className="space-y-3">
          <div className="bg-surface/70 h-9 w-full animate-pulse rounded-lg sm:h-12" />
          <div className="bg-surface/70 h-9 w-3/4 animate-pulse rounded-lg sm:h-12" />
        </div>

        <div className="space-y-2">
          <div className="bg-surface/70 h-5 w-full animate-pulse rounded" />
          <div className="bg-surface/70 h-5 w-5/6 animate-pulse rounded" />
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <div className="border-border-subtle bg-surface/70 h-6 w-16 animate-pulse rounded-md border" />
          <div className="border-border-subtle bg-surface/70 h-6 w-16 animate-pulse rounded-md border" />
          <div className="border-border-subtle bg-surface/70 h-6 w-16 animate-pulse rounded-md border" />
        </div>
      </div>

      {/* Body + TOC grid placeholder */}
      <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
        <div className="min-w-0 max-w-[68ch] space-y-4">
          <div className="bg-surface/70 h-4 w-full animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-11/12 animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-full animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-4/5 animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-full animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-10/12 animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-3/4 animate-pulse rounded" />
          <div className="bg-surface/70 h-4 w-11/12 animate-pulse rounded" />
        </div>

        <div className="border-border-subtle bg-surface/70 hidden h-64 animate-pulse rounded-2xl border lg:block" />
      </div>
    </div>
  );
}
