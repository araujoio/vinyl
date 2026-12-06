import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export const SEARCH_FILTERS = [
  "all",
  "songs",
  "playlists",
  "albums",
  "artists",
  "profiles",
  "genres",
] as const;

export type SearchFilter = (typeof SEARCH_FILTERS)[number];

function buildFilterHref(query: string, filter: SearchFilter) {
  const params = new URLSearchParams({ q: query });
  if (filter !== "all") params.set("type", filter);
  return `/search?${params.toString()}`;
}

export async function SearchFilters({
  query,
  activeFilter,
}: {
  query: string;
  activeFilter: SearchFilter;
}) {
  const t = await getTranslations("Search");

  return (
    <nav
      aria-label="Filtros de busca"
      className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none [&::-webkit-scrollbar]:hidden"
    >
      {SEARCH_FILTERS.map((filter) => {
        const isActive = filter === activeFilter;
        return (
          <Link
            key={filter}
            href={buildFilterHref(query, filter)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              isActive
                ? "bg-neutral-900 text-white shadow-xs dark:bg-white dark:text-black"
                : "bg-neutral-200 text-neutral-800 hover:bg-neutral-300 dark:bg-white/10 dark:text-white dark:hover:bg-white/15"
            }`}
          >
            {t(`filters.${filter}`)}
          </Link>
        );
      })}
    </nav>
  );
}
