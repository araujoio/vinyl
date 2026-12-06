import { HeroMixesSection } from "@/components/home/hero-mixes-section";
import type { HomeGenreKey } from "@/components/home/home-filter-chips";
import { HomeView } from "@/components/home/home-view";
import { PopularArtistsSection } from "@/components/home/popular-artists-section";
import { ReleasesSection } from "@/components/home/releases-section";
import { getHomeMusicData } from "@/services/deezer";

const GENRE_KEYS: HomeGenreKey[] = ["pop", "rock", "electronic"];

export default async function HomePage() {
  const {
    topRowReleases,
    secondRowReleases,
    thirdRowReleases,
    popularArtists,
    firstRowHeroMixes,
    genres,
  } = await getHomeMusicData();

  const genreViews = Object.fromEntries(
    GENRE_KEYS.map((key) => {
      const data = genres[key];
      return [
        key,
        {
          firstRow: <ReleasesSection releases={data.firstRow} titleKey="topMixes" />,
          secondRow:
            data.secondRow.length > 0 ? <ReleasesSection releases={data.secondRow} /> : null,
          thirdRow: data.thirdRow.length > 0 ? <ReleasesSection releases={data.thirdRow} /> : null,
          artists:
            data.artists.length > 0 ? <PopularArtistsSection artists={data.artists} /> : null,
          heroMixes:
            data.heroMixes.length > 0 ? (
              <HeroMixesSection items={data.heroMixes} titleKey="featuredMixesSection" />
            ) : null,
        },
      ];
    })
  ) as Record<
    HomeGenreKey,
    {
      firstRow: React.ReactNode;
      secondRow: React.ReactNode;
      thirdRow: React.ReactNode;
      artists: React.ReactNode;
      heroMixes: React.ReactNode;
    }
  >;

  return (
    <HomeView
      topMixes={<ReleasesSection releases={topRowReleases} titleKey="topMixes" />}
      secondRowReleases={<ReleasesSection releases={secondRowReleases} />}
      thirdRowReleases={<ReleasesSection releases={thirdRowReleases} />}
      popularArtists={<PopularArtistsSection artists={popularArtists} />}
      firstRowHeroMixes={
        <HeroMixesSection items={firstRowHeroMixes} titleKey="featuredMixesSection" />
      }
      genreViews={genreViews}
    />
  );
}
