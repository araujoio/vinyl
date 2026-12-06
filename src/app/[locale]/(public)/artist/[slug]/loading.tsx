export default function ArtistLoading() {
  return (
    <div className="animate-pulse space-y-10 pb-6">
      {/* Hero Skeleton */}
      <div className="flex flex-col gap-6 pt-4 pb-8 sm:flex-row sm:items-center sm:gap-8 md:gap-10">
        <div className="h-40 w-40 shrink-0 rounded-full bg-neutral-200 sm:h-52 sm:w-52 md:h-60 md:w-60 dark:bg-white/10" />
        <div className="space-y-4">
          <div className="h-5 w-36 rounded-full bg-neutral-200 dark:bg-white/10" />
          <div className="h-12 w-64 rounded-xl bg-neutral-200 sm:h-16 sm:w-96 dark:bg-white/10" />
          <div className="h-4 w-44 rounded-full bg-neutral-200 dark:bg-white/10" />
        </div>
      </div>

      {/* Action Bar Skeleton */}
      <div className="flex items-center gap-5 py-2">
        <div className="h-14 w-14 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="h-9 w-24 rounded-full bg-neutral-200 dark:bg-white/10" />
      </div>

      {/* Popular Tracks Skeleton */}
      <div className="space-y-4">
        <div className="h-7 w-36 rounded-lg bg-neutral-200 dark:bg-white/10" />
        <div className="space-y-2">
          {["p1", "p2", "p3", "p4", "p5"].map((id) => (
            <div
              key={id}
              className="flex h-14 items-center justify-between rounded-xl bg-neutral-200/60 px-4 dark:bg-white/5"
            />
          ))}
        </div>
      </div>

      {/* Discography Skeleton */}
      <div className="space-y-4">
        <div className="h-7 w-40 rounded-lg bg-neutral-200 dark:bg-white/10" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {["d1", "d2", "d3", "d4", "d5", "d6"].map((id) => (
            <div key={id} className="aspect-[3/4] rounded-[3px] bg-neutral-200 dark:bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
