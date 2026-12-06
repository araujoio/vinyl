import { getTranslations } from "next-intl/server";
import { ArtistCard } from "@/components/home/artist-card";
import { HorizontalRow } from "@/components/ui/horizontal-row";
import type { ArtistItem } from "@/types/music";

export async function PopularArtistsSection({ artists }: { artists: ArtistItem[] }) {
  const t = await getTranslations("Home");

  return (
    <section>
      <div className="mb-3 flex items-center">
        <h2 className="text-2xl font-bold tracking-tight">{t("popularArtists")}</h2>
      </div>

      <HorizontalRow>
        {artists.map((artist) => (
          <ArtistCard key={artist.id} artist={artist} />
        ))}
      </HorizontalRow>
    </section>
  );
}
