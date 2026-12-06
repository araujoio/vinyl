import { Play } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { PlayableCard } from "@/components/ui/playable-card";
import type { HeroMixItem } from "@/types/music";

export async function HeroMixCard({ item }: { item: HeroMixItem }) {
  const t = await getTranslations("Home");

  const title = item.type
    ? item.type === "radio"
      ? t("radioOf", { name: item.artist })
      : t("mixOf", { name: item.artist })
    : (item.title ?? "");

  const topContext = item.topContextKey
    ? item.topContextKey === "similarTo"
      ? t("similarTo", { name: item.artist })
      : t("madeForYou")
    : (item.topContext ?? "");

  const bottomCaption = item.bottomCaptionKey
    ? item.bottomCaptionKey === "basedOnRecent"
      ? t("basedOnRecent")
      : t("madeForYou")
    : (item.bottomCaption ?? "");

  const artistsText = item.artistsList
    ? item.hasMoreArtists
      ? t("withArtistsAndMore", { artists: item.artistsList.join(", ") })
      : item.artistsList.length > 1
        ? `${item.artistsList.slice(0, -1).join(", ")} ${t("andWord")} ${item.artistsList.at(-1)}`
        : item.artistsList[0] || ""
    : (item.artistsText ?? "");

  return (
    <div className="flex flex-col">
      {/* Top context label above the card */}
      <span className="mb-2 truncate text-[12.5px] font-semibold text-neutral-400">
        {topContext}
      </span>

      {/* The main tall card */}
      <PlayableCard
        collection={{
          kind: "mix",
          id: item.id,
          title,
          artist: item.artist,
          coverUrl: item.thumbnailUrl || item.bgImageUrl,
        }}
        className="group relative aspect-[3/3.9] w-full min-h-[360px] cursor-pointer overflow-hidden rounded-[3px] bg-neutral-900 shadow-xl"
      >
        {/* Full-bleed background image */}
        {item.bgImageUrl && (
          <Image
            src={item.bgImageUrl}
            alt={title}
            fill
            quality={90}
            sizes="(max-width: 640px) 78vw, (max-width: 1024px) 45vw, 32vw"
            className="object-cover object-[50%_25%]"
          />
        )}

        {/* Ambient Dark Gradient Overlays */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/85 via-black/25 to-black/90" />

        {/* Top Header inside the card */}
        <div className="relative z-10 flex items-center gap-3.5 p-5">
          <div className="relative h-13 w-13 shrink-0 overflow-hidden rounded-[3px] bg-neutral-800 shadow-md ring-1 ring-white/10">
            {item.thumbnailUrl && (
              <Image
                src={item.thumbnailUrl}
                alt={title}
                fill
                quality={90}
                sizes="64px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="line-clamp-2 text-[19px] font-bold leading-tight tracking-tight text-white group-hover:underline">
              {title}
            </h3>
            <p className="mt-0.5 truncate text-[12px] font-medium text-white/70">
              {t("playlistVinyl")}
            </p>
          </div>
        </div>

        {/* Bottom Content inside the card */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-4 p-5">
          <p className="line-clamp-2 pr-12 text-[12.5px] font-medium leading-relaxed text-white/85">
            {artistsText}
          </p>

          <button
            type="button"
            aria-label={t("playItem", { name: title })}
            className="absolute right-4 bottom-4 flex h-12 w-12 shrink-0 translate-y-2 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] opacity-0 shadow-2xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105 hover:bg-[#ff66c4] active:scale-95"
          >
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </button>
        </div>
      </PlayableCard>

      {/* Caption below the card */}
      <span className="mt-2 truncate text-[12px] font-normal text-neutral-400">
        {bottomCaption}
      </span>
    </div>
  );
}
