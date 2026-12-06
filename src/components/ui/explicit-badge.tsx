export function ExplicitBadge({ label }: { label: string }) {
  return (
    <span
      title={label}
      className="flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-neutral-400 text-[9px] font-bold text-background dark:bg-neutral-400"
    >
      E
    </span>
  );
}
