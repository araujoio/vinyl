"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

export const HOME_FILTERS = ["all", "pop", "rock", "electronic"] as const;

export type HomeFilter = (typeof HOME_FILTERS)[number];
export type HomeGenreKey = Exclude<HomeFilter, "all">;

type HomeFilterChipsProps = {
  activeFilter?: HomeFilter;
  onFilterChange?: (filter: HomeFilter) => void;
};

export function HomeFilterChips({
  activeFilter: controlledFilter,
  onFilterChange,
}: HomeFilterChipsProps) {
  const t = useTranslations("Home.filters");
  const [internalFilter, setInternalFilter] = useState<HomeFilter>("all");

  const currentFilter = controlledFilter ?? internalFilter;

  const handleSelect = (filter: HomeFilter) => {
    const next = filter === currentFilter && filter !== "all" ? "all" : filter;
    if (onFilterChange) {
      onFilterChange(next);
    } else {
      setInternalFilter(next);
    }
  };

  return (
    <div
      role="tablist"
      aria-label="Filtros"
      className="flex items-center gap-2 overflow-x-auto select-none scrollbar-none [&::-webkit-scrollbar]:hidden"
    >
      {HOME_FILTERS.map((filter) => {
        const isActive = filter === currentFilter;
        return (
          <button
            key={filter}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => handleSelect(filter)}
            className={`shrink-0 cursor-pointer rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition-all duration-200 ${
              isActive
                ? "bg-foreground text-background shadow-xs"
                : "bg-neutral-200 text-neutral-800 hover:bg-neutral-300 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
            }`}
          >
            {t(filter)}
          </button>
        );
      })}
    </div>
  );
}
