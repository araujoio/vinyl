"use client";

import {
  Check,
  CheckCircle2,
  CirclePlus,
  MoreHorizontal,
  Pause,
  Play,
  Shuffle,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ExplicitBadge } from "@/components/ui/explicit-badge";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { Link, useRouter } from "@/i18n/navigation";
import type { AlbumPageData, ArtistPageTrack } from "@/services/deezer";

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function formatTotalDuration(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}min ${secs}s`;
}

export function AlbumHero({ album }: { album: AlbumPageData }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, playCollection, togglePlay, toggleShuffle, isShuffle } =
    usePlayer();
  const [isSaved, setIsSaved] = useState(false);
  const [showCopiedToast, setShowCopiedToast] = useState(false);

  const isCurrentAlbumPlaying = isPlaying && album.tracks.some((t) => t.id === currentTrack?.id);

  const handleToggleSave = () => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    setIsSaved((prev) => !prev);
  };

  const handlePlayAlbum = () => {
    if (isCurrentAlbumPlaying) {
      togglePlay();
      return;
    }

    playCollection({
      kind: "album",
      id: album.id,
      title: album.title,
      artist: album.artist.name,
      coverUrl: album.coverUrl,
    });
  };

  const handleShufflePlay = () => {
    if (!isShuffle) {
      toggleShuffle();
    }
    playCollection({
      kind: "album",
      id: album.id,
      title: album.title,
      artist: album.artist.name,
      coverUrl: album.coverUrl,
    });
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setShowCopiedToast(true);
      setTimeout(() => setShowCopiedToast(false), 2500);
    }
  };

  return (
    <div className="relative">
      {showCopiedToast && (
        <div className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white shadow-xl dark:bg-white dark:text-neutral-900 animate-in fade-in slide-in-from-top-2">
          Link copiado!
        </div>
      )}

      {/* Album Header */}
      <div className="flex flex-col gap-6 pt-4 pb-6 sm:flex-row sm:items-end sm:gap-8">
        {/* Cover */}
        <div className="relative h-44 w-44 shrink-0 overflow-hidden bg-neutral-200 shadow-2xl sm:h-56 sm:w-56 dark:bg-neutral-800">
          {album.coverUrl && (
            <Image
              src={album.coverUrl}
              alt={album.title}
              fill
              priority
              sizes="(max-width: 640px) 176px, 224px"
              className="object-cover"
            />
          )}
        </div>

        {/* Metadata Details */}
        <div className="flex flex-col justify-end">
          <span className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
            {album.recordType === "single" ? "Single" : album.recordType === "ep" ? "EP" : "Álbum"}
          </span>

          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl md:text-6xl dark:text-white">
            {album.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[13.5px] font-medium text-neutral-600 dark:text-neutral-300">
            {album.artist.avatarUrl && (
              <div className="relative h-6 w-6 shrink-0 overflow-hidden rounded-full">
                <Image
                  src={album.artist.avatarUrl}
                  alt={album.artist.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            {album.artist.id ? (
              <Link
                href={`/artist/${album.artist.id}`}
                className="font-bold text-neutral-900 hover:underline dark:text-white"
              >
                {album.artist.name}
              </Link>
            ) : (
              <span className="font-bold text-neutral-900 dark:text-white">
                {album.artist.name}
              </span>
            )}

            {album.releaseYear && <span>• {album.releaseYear}</span>}
            <span>• {album.nbTracks} músicas,</span>
            <span className="text-neutral-500 dark:text-neutral-400">
              {formatTotalDuration(album.duration)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-4 py-3 sm:gap-6">
        {/* Play/Pause Button */}
        <button
          type="button"
          onClick={handlePlayAlbum}
          aria-label={isCurrentAlbumPlaying ? "Pausar" : "Reproduzir"}
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          {isCurrentAlbumPlaying ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="ml-1 h-6 w-6 fill-current" />
          )}
        </button>

        {/* Shuffle Button */}
        <button
          type="button"
          onClick={handleShufflePlay}
          aria-label="Ordem aleatória"
          className={`cursor-pointer rounded-full p-2.5 transition-colors ${
            isShuffle
              ? "text-[#FF4EB8]"
              : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          }`}
        >
          <Shuffle className="h-6 w-6" strokeWidth={2.2} />
        </button>

        {/* Save to library */}
        <button
          type="button"
          onClick={handleToggleSave}
          aria-label={isSaved ? "Salvo" : "Salvar"}
          className="cursor-pointer text-neutral-500 transition-colors hover:text-[#FF4EB8] dark:text-neutral-400"
        >
          {isSaved ? (
            <Check className="h-6 w-6 stroke-[2.5] text-[#FF4EB8]" />
          ) : (
            <CirclePlus className="h-6 w-6" />
          )}
        </button>

        {/* More Options */}
        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Mais opções"
          className="cursor-pointer text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          <MoreHorizontal className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}

export function AlbumTrackList({
  tracks,
  albumTitle,
}: {
  tracks: ArtistPageTrack[];
  albumTitle: string;
}) {
  const t = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, playTrack, isTrackSaved, toggleSaveTrack } = usePlayer();

  const handleToggleSave = (trackId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (isAuthenticated) {
      toggleSaveTrack(trackId);
    } else {
      router.push("/login");
    }
  };

  return (
    <div className="space-y-0.5">
      {tracks.map((track, idx) => {
        const isCurrent = currentTrack?.id === track.id;
        const isSaved = isAuthenticated ? isTrackSaved(track.id) : false;

        return (
          // biome-ignore lint/a11y/useSemanticElements: track row wraps inner action buttons
          <div
            key={track.id}
            role="button"
            tabIndex={0}
            onClick={() =>
              playTrack(track, {
                queue: tracks,
                contextTitle: albumTitle,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                playTrack(track, {
                  queue: tracks,
                  contextTitle: albumTitle,
                });
              }
            }}
            className={`group flex cursor-pointer items-center justify-between rounded-md px-3 py-2 transition-colors ${
              isCurrent
                ? "bg-neutral-100/90 dark:bg-white/10"
                : "hover:bg-neutral-100 dark:hover:bg-white/7"
            }`}
          >
            {/* Left Column: Number/Play, Thumbnail, Title & Artist */}
            <div className="flex min-w-0 flex-1 items-center gap-3.5 pr-4">
              {/* Index Number or Play/Pause Button */}
              <div className="flex w-6 shrink-0 items-center justify-center text-center">
                <span
                  className={`text-[14px] font-semibold tabular-nums text-neutral-400 group-hover:hidden ${
                    isCurrent ? "font-bold text-[#FF4EB8]" : ""
                  }`}
                >
                  {idx + 1}
                </span>
                <button
                  type="button"
                  aria-label={t("playItem", { name: track.title })}
                  className="hidden cursor-pointer text-neutral-900 group-hover:flex dark:text-white"
                >
                  {isCurrent && isPlaying ? (
                    <Pause className="h-4 w-4 fill-current text-[#FF4EB8]" />
                  ) : (
                    <Play className={`h-4 w-4 fill-current ${isCurrent ? "text-[#FF4EB8]" : ""}`} />
                  )}
                </button>
              </div>

              {/* Album Cover Thumbnail */}
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded bg-neutral-200 shadow-xs dark:bg-neutral-800">
                {track.coverUrl && (
                  <Image
                    src={track.coverUrl}
                    alt={track.album || track.title}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                )}
              </div>

              {/* Title and Featured Artist */}
              <div className="min-w-0 flex-1">
                <p
                  className={`truncate text-[14px] font-medium group-hover:underline ${
                    isCurrent ? "font-bold text-[#FF4EB8]" : "text-foreground"
                  }`}
                >
                  {track.title}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-neutral-500 dark:text-neutral-400">
                  {track.isExplicit && <ExplicitBadge label={t("explicit")} />}
                  <span className="truncate">{track.artist}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Badge "Música", Plus/Check Button, Duration - fixed exactly like Search page */}
            <div className="flex shrink-0 items-center gap-6 pl-4">
              <span className="rounded bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                {t("song")}
              </span>

              <button
                type="button"
                onClick={(e) => handleToggleSave(track.id, e)}
                aria-label={isSaved ? t("addedToLibrary") : t("addToPlaylist")}
                className="cursor-pointer text-neutral-400 transition-colors hover:text-[#FF4EB8]"
              >
                {isSaved ? (
                  <CheckCircle2 className="h-5 w-5 text-[#FF4EB8]" />
                ) : (
                  <CirclePlus className="h-5 w-5" />
                )}
              </button>

              {track.duration > 0 && (
                <span className="w-10 text-right text-[12.5px] text-neutral-400 tabular-nums">
                  {formatDuration(track.duration)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
