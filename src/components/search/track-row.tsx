"use client";

import { CheckCircle2, CirclePlus, Pause, Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ExplicitBadge } from "@/components/ui/explicit-badge";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";
import type { TrackItem } from "@/types/music";

function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function TrackRow({
  track,
  queue,
  contextTitle,
  badgeText,
}: {
  track: TrackItem;
  queue?: TrackItem[];
  contextTitle?: string;
  badgeText?: string;
}) {
  const t = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, playTrack, isTrackSaved, toggleSaveTrack } = usePlayer();

  const isCurrent = currentTrack?.id === track.id;
  // Exclusive feature for authenticated users
  const isSaved = isAuthenticated ? isTrackSaved(track.id) : false;

  const handleToggleSave = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (isAuthenticated) {
      toggleSaveTrack(track.id);
    } else {
      router.push("/login");
    }
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: track row wraps inner action buttons
    <div
      role="button"
      tabIndex={0}
      onClick={() => playTrack(track, { queue, contextTitle })}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          playTrack(track, { queue, contextTitle });
        }
      }}
      className={`group flex cursor-pointer items-center justify-between rounded-md px-3 py-2 transition-colors ${
        isCurrent
          ? "bg-neutral-100/90 dark:bg-white/10"
          : "hover:bg-neutral-100 dark:hover:bg-white/7"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded bg-neutral-200 shadow-xs dark:bg-neutral-800">
          {track.coverUrl && (
            <Image
              src={track.coverUrl}
              alt={track.album}
              fill
              sizes="44px"
              className="object-cover"
            />
          )}
          <button
            type="button"
            aria-label={t("playItem", { name: track.title })}
            className={`absolute inset-0 flex cursor-pointer items-center justify-center bg-black/55 text-white transition-opacity ${
              isCurrent ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {isCurrent && isPlaying ? (
              <Pause className="h-4 w-4 fill-current text-[#FF4EB8]" />
            ) : (
              <Play
                className={`ml-0.5 h-4 w-4 fill-current ${isCurrent ? "text-[#FF4EB8]" : ""}`}
              />
            )}
          </button>
        </div>

        <div className="min-w-0">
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

      <div className="flex shrink-0 items-center gap-6 pl-4">
        <span className="rounded bg-neutral-200 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:bg-white/10 dark:text-neutral-300">
          {badgeText || t("song")}
        </span>

        <button
          type="button"
          onClick={handleToggleSave}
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
}
