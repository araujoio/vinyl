export default function SearchLoading() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="flex gap-2">
        {["f1", "f2", "f3", "f4", "f5", "f6", "f7"].map((id) => (
          <div key={id} className="h-8 w-20 rounded-full bg-neutral-200 dark:bg-white/10" />
        ))}
      </div>

      <div className="h-28 rounded-xl bg-neutral-200 dark:bg-white/5" />

      <div className="space-y-4">
        <div className="h-7 w-48 rounded bg-neutral-200 dark:bg-white/10" />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5">
          {["c1", "c2", "c3", "c4", "c5"].map((id) => (
            <div key={id} className="aspect-[3/4] rounded-[3px] bg-neutral-200 dark:bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
