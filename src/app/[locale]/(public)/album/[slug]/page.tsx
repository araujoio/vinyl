import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlbumHero, AlbumTrackList } from "@/components/album/album-view";
import { getAlbumPageData } from "@/services/deezer";
import AlbumLoading from "./loading";

type PageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

async function AlbumDetails({ params }: PageProps) {
  const { slug } = await params;
  const album = await getAlbumPageData(slug);

  if (!album) {
    notFound();
  }

  return (
    <div className="space-y-8 pb-6">
      <title>{`${album.title} - Álbum de ${album.artist.name} | Vinyl`}</title>

      {/* Album Header & Actions */}
      <AlbumHero album={album} />

      {/* Album Track List */}
      <AlbumTrackList tracks={album.tracks} albumTitle={album.title} />
    </div>
  );
}

export default function AlbumPage({ params }: PageProps) {
  return (
    <Suspense fallback={<AlbumLoading />}>
      <AlbumDetails params={params} />
    </Suspense>
  );
}
