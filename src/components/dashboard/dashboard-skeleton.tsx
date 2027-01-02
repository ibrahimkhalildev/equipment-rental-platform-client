export function DashboardLoadingSkeleton() {
  return (
    <div className="flex min-h-screen bg-[#F5F5F8] dark:bg-[#0E0A21]">
      <div className="hidden w-68 shrink-0 bg-[#17113B] p-6 lg:block">
        <div className="h-8 w-36 animate-pulse rounded-lg bg-white/10" />
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded-xl bg-white/8" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 sm:p-8">
        <div className="h-12 w-72 animate-pulse rounded-xl bg-muted" />
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
        <div className="mt-6 h-80 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    </div>
  );
}

export function DashboardSectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="h-32 animate-pulse rounded-3xl bg-muted" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-28 animate-pulse rounded-2xl border border-border bg-card"
          />
        ))}
      </div>
      <div className="h-96 animate-pulse rounded-3xl border border-border bg-card" />
    </div>
  );
}
