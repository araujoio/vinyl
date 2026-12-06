import { getTranslations } from "next-intl/server";
import { ArtistCard } from "@/components/home/artist-card";
import { ReleaseCard } from "@/components/home/release-card";
import { PlaylistCard } from "@/components/search/playlist-card";
import {
  SEARCH_FILTERS,
  type SearchFilter,
  SearchFilters,
} from "@/components/search/search-filters";
import { TopResultCard } from "@/components/search/top-result-card";
import { TrackRow } from "@/components/search/track-row";
import { HorizontalRow } from "@/components/ui/horizontal-row";
import { Link } from "@/i18n/navigation";
import { searchMusic } from "@/services/deezer";

function isValidFilter(filter: string | undefined): filter is SearchFilter {
  return typeof filter === "string" && SEARCH_FILTERS.includes(filter as SearchFilter);
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string }>;
}) {
  const { q: rawQuery, type: rawType } = await searchParams;
  const query = rawQuery?.trim() ?? "";
  const activeFilter: SearchFilter = isValidFilter(rawType) ? rawType : "all";

  if (!query) {
    return null;
  }

  const trackLimit = activeFilter === "songs" ? 40 : 20;
  const [t, results] = await Promise.all([
    getTranslations("Search"),
    searchMusic(query, {
      trackLimit,
      limit: 12,
    }),
  ]);
  const { artists, tracks, albums, playlists, topResult } = results;
  const hasResults =
    Boolean(topResult) ||
    artists.length > 0 ||
    tracks.length > 0 ||
    albums.length > 0 ||
    playlists.length > 0;

  if (!hasResults) {
    return (
      <div className="space-y-6">
        <SearchFilters query={query} activeFilter={activeFilter} />
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <h2 className="text-2xl font-bold text-foreground">{t("noResultsTitle", { query })}</h2>
          <p className="mt-3 max-w-md text-sm text-neutral-500 dark:text-neutral-400">
            {t("noResultsDescription")}
          </p>
        </div>
      </div>
    );
  }

  const topArtist = artists[0];

  return (
    <div className="space-y-8">
      <SearchFilters query={query} activeFilter={activeFilter} />

      {activeFilter === "all" && (
        <>
          {topResult && (
            <section className="space-y-3">
              <TopResultCard item={topResult} />
            </section>
          )}

          {playlists.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">
                {t("featuring", { name: topArtist?.name || query })}
              </h2>
              <HorizontalRow>
                {playlists.map((playlist) => (
                  <PlaylistCard key={playlist.id} playlist={playlist} />
                ))}
              </HorizontalRow>
            </section>
          )}

          {tracks.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("songs")}</h2>
                {tracks.length > 8 && (
                  <Link
                    href={`/search?q=${encodeURIComponent(query)}&type=songs`}
                    className="text-sm font-bold text-neutral-400 hover:text-foreground hover:underline"
                  >
                    {t("seeAll")}
                  </Link>
                )}
              </div>
              <div className="space-y-1">
                {tracks.slice(0, 10).map((track) => (
                  <TrackRow
                    key={track.id}
                    track={track}
                    queue={tracks}
                    contextTitle={topArtist?.name || query}
                  />
                ))}
              </div>
            </section>
          )}

          {albums.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("albums")}</h2>
              <HorizontalRow>
                {albums.map((album) => (
                  <ReleaseCard key={album.id} release={album} />
                ))}
              </HorizontalRow>
            </section>
          )}

          {artists.length > 1 && (
            <section className="space-y-4">
              <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("artists")}</h2>
              <HorizontalRow>
                {artists.slice(1, 8).map((artist) => (
                  <ArtistCard key={artist.id} artist={artist} />
                ))}
              </HorizontalRow>
            </section>
          )}
        </>
      )}

      {activeFilter === "songs" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("songs")}</h2>
            <span className="text-sm font-medium text-neutral-400">
              {tracks.length} {t("songs").toLowerCase()}
            </span>
          </div>
          <div className="space-y-1">
            {tracks.map((track) => (
              <TrackRow key={track.id} track={track} queue={tracks} contextTitle={query} />
            ))}
          </div>
        </section>
      )}

      {activeFilter === "playlists" && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("playlists")}</h2>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {playlists.map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </section>
      )}

      {activeFilter === "albums" && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("albums")}</h2>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {albums.map((album) => (
              <ReleaseCard key={album.id} release={album} />
            ))}
          </div>
        </section>
      )}

      {activeFilter === "artists" && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">{t("artists")}</h2>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {artists.slice(0, 18).map((artist) => (
              <ArtistCard key={artist.id} artist={artist} />
            ))}
          </div>
        </section>
      )}

      {(activeFilter === "profiles" || activeFilter === "genres") && (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {t(`filters.${activeFilter}`)}
          </h2>
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {playlists.slice(0, 12).map((playlist) => (
              <PlaylistCard key={playlist.id} playlist={playlist} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
