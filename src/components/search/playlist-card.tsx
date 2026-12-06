"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { usePlayer } from "@/context/player-context";
import type { PlaylistItem } from "@/types/music";

export function PlaylistCard({ playlist }: { playlist: PlaylistItem }) {
  const t = useTranslations("Search");
  const { playCollection } = usePlayer();

  return (
    <button
      type="button"
      onClick={() =>
        playCollection({
          kind: "playlist",
          id: playlist.id,
          title: playlist.title,
          artist: playlist.owner,
          coverUrl: playlist.coverUrl,
        })
      }
      className="group w-full cursor-pointer text-left"
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[3px] bg-neutral-200 shadow-xs dark:bg-neutral-800">
        {playlist.coverUrl && (
          <Image
            src={playlist.coverUrl}
            alt={playlist.title}
            fill
            quality={90}
            sizes="(max-width: 640px) 65vw, (max-width: 1024px) 33vw, 24vw"
            className="object-cover object-[50%_25%]"
          />
        )}
        <span
          aria-hidden="true"
          className="absolute right-2.5 bottom-2.5 flex h-11 w-11 translate-y-2 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105 hover:bg-[#ff66c4] active:scale-95"
        >
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
      </div>
      <div className="mt-2 text-left">
        <h3 className="truncate text-[13.5px] leading-snug font-semibold text-foreground group-hover:underline">
          {playlist.title}
        </h3>
        <p className="mt-0.5 truncate text-[12.5px] leading-tight text-neutral-500 dark:text-neutral-400">
          {t("byOwner", { owner: playlist.owner || "Vinyl" })}
        </p>
      </div>
    </button>
  );
}
