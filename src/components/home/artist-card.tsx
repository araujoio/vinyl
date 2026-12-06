import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { CardPlayButton } from "@/components/ui/card-play-button";
import { Link } from "@/i18n/navigation";
import type { ArtistItem } from "@/types/music";

export async function ArtistCard({ artist }: { artist: ArtistItem }) {
  const t = await getTranslations("Home");

  return (
    <div className="group relative">
      <Link href={`/artist/${artist.id}`} className="block cursor-pointer focus:outline-none">
        <div className="relative aspect-square w-full">
          <div className="relative h-full w-full overflow-hidden rounded-full bg-neutral-100 shadow-md dark:bg-neutral-800">
            {artist.avatarUrl && (
              <Image
                src={artist.avatarUrl}
                alt={artist.name}
                fill
                quality={90}
                sizes="(max-width: 640px) 65vw, (max-width: 1024px) 33vw, 24vw"
                className="object-cover object-[50%_25%]"
              />
            )}
          </div>
          <CardPlayButton
            collection={{
              kind: "artist",
              id: artist.id,
              title: artist.name,
              artist: artist.name,
              coverUrl: artist.avatarUrl,
            }}
            ariaLabel={t("playItem", { name: artist.name })}
            className="absolute right-2 bottom-2 flex h-11 w-11 translate-y-2 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] opacity-0 shadow-lg transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105 hover:bg-[#ff66c4]"
          />
        </div>
        <div className="mt-2 text-left">
          <h3 className="truncate text-[13.5px] leading-snug font-semibold text-foreground group-hover:underline">
            {artist.name}
          </h3>
          <p className="mt-0.5 truncate font-noto text-[12.5px] leading-tight text-neutral-500 dark:text-neutral-400">
            {t("artistRole")}
          </p>
        </div>
      </Link>
    </div>
  );
}
