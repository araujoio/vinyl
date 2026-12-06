"use client";

import { type ReactNode, useState } from "react";
import {
  type HomeFilter,
  HomeFilterChips,
  type HomeGenreKey,
} from "@/components/home/home-filter-chips";

type GenreViewNodes = {
  firstRow: ReactNode;
  secondRow: ReactNode;
  thirdRow: ReactNode;
  artists: ReactNode;
  heroMixes: ReactNode;
};

type HomeViewProps = {
  topMixes: ReactNode;
  secondRowReleases: ReactNode;
  thirdRowReleases: ReactNode;
  popularArtists: ReactNode;
  firstRowHeroMixes: ReactNode;
  genreViews: Record<HomeGenreKey, GenreViewNodes>;
};

export function HomeView({
  topMixes,
  secondRowReleases,
  thirdRowReleases,
  popularArtists,
  firstRowHeroMixes,
  genreViews,
}: HomeViewProps) {
  const [activeFilter, setActiveFilter] = useState<HomeFilter>("all");
  const activeGenre = activeFilter !== "all" ? genreViews[activeFilter] : null;

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        <HomeFilterChips activeFilter={activeFilter} onFilterChange={setActiveFilter} />
        {activeFilter === "all" && topMixes}
        {activeGenre?.firstRow}
      </div>

      {activeFilter === "all" && (
        <>
          {secondRowReleases}
          {thirdRowReleases}
          {popularArtists}
          {firstRowHeroMixes}
        </>
      )}

      {activeGenre && (
        <>
          {activeGenre.secondRow}
          {activeGenre.thirdRow}
          {activeGenre.artists}
          {activeGenre.heroMixes}
        </>
      )}
    </div>
  );
}
