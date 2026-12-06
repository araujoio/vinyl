"use client";

import { CheckCircle2, CirclePlus, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ExplicitBadge } from "@/components/ui/explicit-badge";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";
import type { ArtistPageTrack } from "@/services/deezer";

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function ArtistPopularTracks({
  tracks,
  artistName,
}: {
  tracks: ArtistPageTrack[];
  artistName: string;
}) {
  const t = useTranslations("Artist");
  const searchT = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, playTrack, isTrackSaved, toggleSaveTrack } = usePlayer();

  const [isExpanded, setIsExpanded] = useState(false);
  const displayedTracks = isExpanded ? tracks.slice(0, 10) : tracks.slice(0, 5);

  const handleToggleSave = (trackId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (isAuthenticated) {
      toggleSaveTrack(trackId);
    } else {
      router.push("/login");
    }
  };

  if (tracks.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
        {t("popular")}
      </h2>

      <div className="space-y-0.5">
        {displayedTracks.map((track, idx) => {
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
                  contextTitle: artistName,
                })
              }
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  playTrack(track, {
                    queue: tracks,
                    contextTitle: artistName,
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
                      isCurrent ? "text-[#FF4EB8] font-bold" : ""
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <button
                    type="button"
                    aria-label={searchT("playItem", { name: track.title })}
                    className="hidden cursor-pointer text-neutral-900 group-hover:flex dark:text-white"
                  >
                    {isCurrent && isPlaying ? (
                      <Pause className="h-4 w-4 fill-current text-[#FF4EB8]" />
                    ) : (
                      <Play
                        className={`h-4 w-4 fill-current ${isCurrent ? "text-[#FF4EB8]" : ""}`}
                      />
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
                    {track.isExplicit && <ExplicitBadge label={searchT("explicit")} />}
                    <span className="truncate">{track.artist}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Badge "Música", Plus/Check Button, Duration - fixed exactly like Search page */}
              <div className="flex shrink-0 items-center gap-6 pl-4">
                <span className="rounded bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
                  {searchT("song")}
                </span>

                <button
                  type="button"
                  onClick={(e) => handleToggleSave(track.id, e)}
                  aria-label={isSaved ? searchT("addedToLibrary") : searchT("addToPlaylist")}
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

      {/* Show more / Show less toggle button */}
      {tracks.length > 5 && (
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="mt-2 cursor-pointer text-[13.5px] font-bold text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          {isExpanded ? t("seeLess") : t("seeMore")}
        </button>
      )}
    </section>
  );
}
