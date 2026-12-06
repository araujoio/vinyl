"use client";

import { Check, Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";
import type { ArtistItem, TopResultItem } from "@/types/music";

export function TopResultCard({
  item,
}: {
  item: TopResultItem | { kind: "artist"; artist: ArtistItem };
}) {
  const t = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { playCollection, playTrack } = usePlayer();
  const [isFollowing, setIsFollowing] = useState(false);

  if (item.kind === "track") {
    const track = item.track;
    return (
      // biome-ignore lint/a11y/useSemanticElements: card container wraps inner play button
      <div
        role="button"
        tabIndex={0}
        onClick={() => playTrack(track)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playTrack(track);
          }
        }}
        className="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl bg-neutral-100 p-5 transition-colors sm:flex-row sm:items-center dark:bg-[#181818] dark:hover:bg-[#202020]"
      >
        <div className="flex min-w-0 items-center gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-neutral-200 shadow-md sm:h-24 sm:w-24 dark:bg-neutral-800">
            {track.coverUrl && (
              <Image
                src={track.coverUrl}
                alt={track.title}
                fill
                sizes="(max-width: 640px) 80px, 96px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {track.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">
              {t("song")} • {track.artist}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 self-end sm:self-center">
          <button
            type="button"
            aria-label={t("playItem", { name: track.title })}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-lg transition-transform hover:scale-105 hover:bg-[#ff66c4] active:scale-95"
          >
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </button>
        </div>
      </div>
    );
  }

  if (item.kind === "album") {
    const album = item.album;
    const playAlbum = () =>
      playCollection({
        kind: "album",
        id: album.id,
        title: album.title,
        artist: album.artist,
        coverUrl: album.coverUrl,
      });

    return (
      // biome-ignore lint/a11y/useSemanticElements: card container wraps inner play button
      <div
        role="button"
        tabIndex={0}
        onClick={playAlbum}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            playAlbum();
          }
        }}
        className="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl bg-neutral-100 p-5 transition-colors sm:flex-row sm:items-center dark:bg-[#181818] dark:hover:bg-[#202020]"
      >
        <div className="flex min-w-0 items-center gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-neutral-200 shadow-md sm:h-24 sm:w-24 dark:bg-neutral-800">
            {album.coverUrl && (
              <Image
                src={album.coverUrl}
                alt={album.title}
                fill
                sizes="(max-width: 640px) 80px, 96px"
                className="object-cover"
              />
            )}
          </div>
          <div className="min-w-0">
            <h2 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {album.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">
              {t("album")} • {album.artist}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-4 self-end sm:self-center">
          <button
            type="button"
            aria-label={t("playItem", { name: album.title })}
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-lg transition-transform hover:scale-105 hover:bg-[#ff66c4] active:scale-95"
          >
            <Play className="ml-0.5 h-6 w-6 fill-current" />
          </button>
        </div>
      </div>
    );
  }

  const artist = item.artist;
  return (
    // biome-ignore lint/a11y/useSemanticElements: card container wraps inner follow and play buttons
    <div
      role="button"
      tabIndex={0}
      onClick={() => router.push(`/artist/${artist.id}`)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          router.push(`/artist/${artist.id}`);
        }
      }}
      className="group flex cursor-pointer flex-col justify-between gap-4 rounded-xl bg-neutral-100 p-5 transition-colors sm:flex-row sm:items-center dark:bg-[#181818] dark:hover:bg-[#202020]"
    >
      <div className="flex min-w-0 items-center gap-5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-neutral-200 shadow-md sm:h-24 sm:w-24 dark:bg-neutral-800">
          {artist.avatarUrl && (
            <Image
              src={artist.avatarUrl}
              alt={artist.name}
              fill
              sizes="(max-width: 640px) 80px, 96px"
              className="object-cover"
            />
          )}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {artist.name}
          </h2>
          <p className="mt-1 text-sm font-medium text-neutral-500 dark:text-neutral-400">
            {t("artist")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4 self-end sm:self-center">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            if (!isAuthenticated) {
              router.push("/login");
              return;
            }
            setIsFollowing((prev) => !prev);
          }}
          className={`cursor-pointer rounded-full border px-5 py-1.5 text-[13px] font-bold transition-all hover:scale-105 ${
            isFollowing
              ? "border-[#FF4EB8] bg-[#FF4EB8]/10 text-[#FF4EB8]"
              : "border-neutral-400 text-foreground hover:border-foreground"
          }`}
        >
          {isFollowing ? (
            <span className="flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
              {t("following")}
            </span>
          ) : (
            t("follow")
          )}
        </button>

        <button
          type="button"
          aria-label={t("playItem", { name: artist.name })}
          onClick={(e) => {
            e.stopPropagation();
            playCollection({
              kind: "artist",
              id: artist.id,
              title: artist.name,
              artist: artist.name,
              coverUrl: artist.avatarUrl,
            });
          }}
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-lg transition-transform hover:scale-105 hover:bg-[#ff66c4] active:scale-95"
        >
          <Play className="ml-0.5 h-6 w-6 fill-current" />
        </button>
      </div>
    </div>
  );
}
