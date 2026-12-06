import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArtistDiscography } from "@/components/artist/artist-discography";
import { ArtistHero } from "@/components/artist/artist-hero";
import { ArtistPopularTracks } from "@/components/artist/artist-popular-tracks";
import { getArtistPageData } from "@/services/deezer";
import ArtistLoading from "./loading";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

async function ArtistDetails({ params }: PageProps) {
  const { locale, slug } = await params;
  const artist = await getArtistPageData(slug, locale);

  if (!artist) {
    notFound();
  }

  return (
    <div className="space-y-10 pb-6">
      <title>{`${artist.name} | Vinyl`}</title>

      {/* 1. Artist Profile Header & Action Controls */}
      <ArtistHero artist={artist} />

      {/* 2. Top 10 Most Popular Tracks */}
      <ArtistPopularTracks tracks={artist.topTracks} artistName={artist.name} />

      {/* 3. Discography (Albums, Singles, EPs, Compilations) */}
      <ArtistDiscography discography={artist.discography} artistName={artist.name} />
    </div>
  );
}

export default function ArtistPage({ params }: PageProps) {
  return (
    <Suspense fallback={<ArtistLoading />}>
      <ArtistDetails params={params} />
    </Suspense>
  );
}
