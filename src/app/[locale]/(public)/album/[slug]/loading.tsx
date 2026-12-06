export default function AlbumLoading() {
  return (
    <div className="animate-pulse space-y-8 pb-6">
      {/* Hero Skeleton */}
      <div className="flex flex-col gap-6 pt-4 pb-6 sm:flex-row sm:items-end sm:gap-8">
        <div className="h-44 w-44 shrink-0 bg-neutral-200 shadow-xl sm:h-56 sm:w-56 dark:bg-white/10" />
        <div className="space-y-3">
          <div className="h-4 w-16 rounded-full bg-neutral-200 dark:bg-white/10" />
          <div className="h-10 w-64 rounded-xl bg-neutral-200 sm:h-14 sm:w-96 dark:bg-white/10" />
          <div className="flex items-center gap-2">
            <div className="h-6 w-6 rounded-full bg-neutral-200 dark:bg-white/10" />
            <div className="h-4 w-48 rounded-full bg-neutral-200 dark:bg-white/10" />
          </div>
        </div>
      </div>

      {/* Action Bar Skeleton */}
      <div className="flex items-center gap-5 py-2">
        <div className="h-14 w-14 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-white/10" />
        <div className="h-9 w-9 rounded-full bg-neutral-200 dark:bg-white/10" />
      </div>

      {/* Track List Skeleton */}
      <div className="space-y-2 pt-2">
        {["t1", "t2", "t3", "t4", "t5", "t6", "t7", "t8"].map((id) => (
          <div
            key={id}
            className="flex h-14 items-center justify-between rounded-xl bg-neutral-200/50 px-4 dark:bg-white/5"
          />
        ))}
      </div>
    </div>
  );
}
