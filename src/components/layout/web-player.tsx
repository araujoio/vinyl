"use client";

import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CirclePlus,
  Loader2,
  Volume1,
  Volume2,
  VolumeX,
} from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { ExplicitBadge } from "@/components/ui/explicit-badge";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0:00";
  const whole = Math.floor(seconds);
  const mins = Math.floor(whole / 60);
  const secs = String(whole % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function WebPlayer() {
  const t = useTranslations("WebPlayer");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    currentTrack,
    isPlaying,
    isLoadingVideo,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    repeatMode,
    panelMode,
    lyrics,
    togglePlay,
    nextTrack,
    prevTrack,
    seekTo,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleSidebarPanel,
    isTrackSaved,
    toggleSaveTrack,
    scrollToLyrics,
  } = usePlayer();

  const hasTrack = Boolean(currentTrack);
  const effectiveVolume = isMuted ? 0 : volume;
  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const saved = isAuthenticated && currentTrack ? isTrackSaved(currentTrack.id) : false;

  return (
    <footer className="relative z-40 col-span-1 flex h-18 items-center justify-between gap-3 border-t border-black/8 bg-neutral-200 px-3 text-foreground transition-colors duration-200 select-none sm:px-6 lg:col-span-3 lg:h-22 lg:gap-4 lg:px-8 dark:border-white/8 dark:bg-black amoled:border-white/12 amoled:bg-[#121212]">
      {/* Mobile/Tablet thin top progress bar */}
      {hasTrack && duration > 0 && (
        <div className="pointer-events-none absolute top-0 right-0 left-0 h-0.5 bg-foreground/10 lg:hidden">
          <div style={{ width: `${progressPercent}%` }} className="h-full bg-[#FF4EB8]" />
        </div>
      )}

      {/* Left: Currently Playing Track Info */}
      <div className="flex min-w-0 flex-1 items-center gap-3 lg:min-w-45 lg:basis-0 lg:gap-3.5">
        {currentTrack && (
          <>
            <button
              type="button"
              onClick={toggleSidebarPanel}
              title={t("nowPlayingView")}
              aria-label={t("nowPlayingView")}
              className="group relative h-11 w-11 shrink-0 cursor-pointer overflow-hidden bg-neutral-300 shadow-sm lg:h-14 lg:w-14 dark:bg-neutral-800"
            >
              {currentTrack.coverUrl && (
                <Image
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              )}
              <span className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-white opacity-0 transition-opacity group-hover:opacity-100">
                {panelMode === "sidebar" ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronUp className="h-4 w-4" />
                )}
              </span>
            </button>

            <div className="min-w-0">
              <button
                type="button"
                onClick={toggleSidebarPanel}
                className="block max-w-full cursor-pointer truncate text-left text-[13.5px] font-semibold text-foreground hover:underline"
              >
                {currentTrack.title}
              </button>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-neutral-600 dark:text-neutral-400">
                {currentTrack.isExplicit && <ExplicitBadge label="E" />}
                <span className="truncate">{currentTrack.artist}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (isAuthenticated) {
                  toggleSaveTrack(currentTrack.id);
                } else {
                  router.push("/login");
                }
              }}
              aria-label={saved ? t("removeFromLibrary") : t("saveToLibrary")}
              title={saved ? t("removeFromLibrary") : t("saveToLibrary")}
              className="ml-1 shrink-0 cursor-pointer text-foreground/55 transition-colors hover:text-foreground"
            >
              {saved ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-[#FF4EB8]" />
              ) : (
                <CirclePlus className="h-4.5 w-4.5" />
              )}
            </button>
          </>
        )}
      </div>

      {/* Center: Playback Controls & Seek Bar */}
      <div className="flex shrink-0 flex-col items-center gap-2 lg:w-[40%] lg:max-w-180.5">
        <div className="flex items-center gap-3.5 sm:gap-5 lg:gap-6">
          <button
            type="button"
            disabled={!hasTrack}
            onClick={toggleShuffle}
            className={`relative hidden cursor-pointer transition-colors disabled:cursor-default disabled:text-foreground/30 lg:block ${
              isShuffle ? "text-[#FF4EB8]" : "text-foreground/65 hover:text-foreground"
            }`}
            aria-label={t("shuffle")}
            title={t("shuffle")}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
              <path d="M13.151.922a.75.75 0 1 0-1.06 1.06L13.109 3H11.16a3.75 3.75 0 0 0-2.873 1.34l-6.173 7.356A2.25 2.25 0 0 1 .39 12.5H0V14h.391a3.75 3.75 0 0 0 2.873-1.34l6.173-7.356a2.25 2.25 0 0 1 1.724-.804h1.947l-1.017 1.018a.75.75 0 0 0 1.06 1.06L15.98 3.75 13.15.922zM.391 3.5H0V2h.391c1.109 0 2.16.49 2.873 1.34L4.89 5.277l-.979 1.167-1.796-2.14A2.25 2.25 0 0 0 .39 3.5z" />
              <path d="m7.5 10.723.98-1.167.957 1.14a2.25 2.25 0 0 0 1.724.804h1.947l-1.017-1.018a.75.75 0 1 1 1.06-1.06l2.829 2.828-2.829 2.828a.75.75 0 1 1-1.06-1.06L13.109 13H11.16a3.75 3.75 0 0 1-2.873-1.34l-.787-.938z" />
            </svg>
            {isShuffle && (
              <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#FF4EB8]" />
            )}
          </button>

          <button
            type="button"
            disabled={!hasTrack}
            onClick={prevTrack}
            className="cursor-pointer text-foreground/70 transition-colors hover:text-foreground disabled:cursor-default disabled:text-foreground/30"
            aria-label={t("previous")}
            title={t("previous")}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
              <path d="M3.3 1a.7.7 0 0 1 .7.7v5.15l9.95-5.744a.7.7 0 0 1 1.05.606v12.575a.7.7 0 0 1-1.05.607L4 9.149V14.3a.7.7 0 0 1-.7.7H1.7a.7.7 0 0 1-.7-.7V1.7a.7.7 0 0 1 .7-.7h1.6z" />
            </svg>
          </button>

          <button
            type="button"
            disabled={!hasTrack}
            onClick={togglePlay}
            className={`flex h-8.5 w-8.5 items-center justify-center rounded-full transition-transform ${
              hasTrack
                ? "cursor-pointer bg-foreground text-background hover:scale-105 active:scale-95"
                : "bg-foreground/25 text-background"
            }`}
            aria-label={isPlaying ? t("pause") : t("play")}
            title={isPlaying ? t("pause") : t("play")}
          >
            {isLoadingVideo && !isPlaying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
                <path d="M2.7 1a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7H2.7zm8 0a.7.7 0 0 0-.7.7v12.6a.7.7 0 0 0 .7.7h2.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-2.6z" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" aria-hidden="true" className="ml-0.5 h-4 w-4 fill-current">
                <path d="M3 1.713a.7.7 0 0 1 1.05-.607l10.89 6.288a.7.7 0 0 1 0 1.212L4.05 14.894A.7.7 0 0 1 3 14.288V1.713z" />
              </svg>
            )}
          </button>

          <button
            type="button"
            disabled={!hasTrack}
            onClick={nextTrack}
            className="cursor-pointer text-foreground/70 transition-colors hover:text-foreground disabled:cursor-default disabled:text-foreground/30"
            aria-label={t("next")}
            title={t("next")}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
              <path d="M12.7 1a.7.7 0 0 0-.7.7v5.15L2.05 1.107A.7.7 0 0 0 1 1.712v12.575a.7.7 0 0 0 1.05.607L12 9.149V14.3a.7.7 0 0 0 .7.7h1.6a.7.7 0 0 0 .7-.7V1.7a.7.7 0 0 0-.7-.7h-1.6z" />
            </svg>
          </button>

          <button
            type="button"
            disabled={!hasTrack}
            onClick={cycleRepeat}
            className={`relative hidden cursor-pointer transition-colors disabled:cursor-default disabled:text-foreground/30 lg:block ${
              repeatMode !== "off" ? "text-[#FF4EB8]" : "text-foreground/65 hover:text-foreground"
            }`}
            aria-label={t("repeat")}
            title={t("repeat")}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
              <path d="M0 4.75A3.75 3.75 0 0 1 3.75 1h8.5A3.75 3.75 0 0 1 16 4.75v5a3.75 3.75 0 0 1-3.75 3.75H9.81l1.018 1.018a.75.75 0 1 1-1.06 1.06L6.939 12.75l2.829-2.828a.75.75 0 1 1 1.06 1.06L9.811 12h2.439a2.25 2.25 0 0 0 2.25-2.25v-5a2.25 2.25 0 0 0-2.25-2.25h-8.5A2.25 2.25 0 0 0 1.5 4.75v5A2.25 2.25 0 0 0 3.75 12H5v1.5H3.75A3.75 3.75 0 0 1 0 9.75v-5z" />
            </svg>
            {repeatMode === "one" && (
              <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#FF4EB8] text-[9px] font-black text-[#11001F]">
                1
              </span>
            )}
            {repeatMode !== "off" && (
              <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#FF4EB8]" />
            )}
          </button>
        </div>

        <div className="hidden w-full items-center gap-2 font-noto lg:flex">
          <span className="min-w-8 text-right text-[11px] font-normal text-foreground/55 tabular-nums">
            {hasTrack ? formatTime(currentTime) : "-:--"}
          </span>

          <div className="group relative flex h-3 flex-1 items-center">
            <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/15">
              <div
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-foreground transition-colors group-hover:bg-[#FF4EB8]"
              />
            </div>
            {hasTrack && duration > 0 && (
              <span
                style={{ left: `${progressPercent}%` }}
                className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-white opacity-0 shadow-md ring-1 ring-black/20 transition-opacity group-hover:opacity-100"
              />
            )}
            {hasTrack && duration > 0 && (
              <input
                type="range"
                min={0}
                max={Math.max(1, duration)}
                step={0.1}
                value={Math.min(currentTime, duration)}
                onChange={(e) => seekTo(Number(e.target.value))}
                aria-label="Seek"
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              />
            )}
          </div>

          <span className="min-w-8 text-[11px] font-normal text-foreground/55 tabular-nums">
            {hasTrack && duration > 0 ? formatTime(duration) : "-:--"}
          </span>
        </div>
      </div>

      {/* Right: Canvas Toggle, Lyrics, Volume, Miniplayer, Fullscreen */}
      <div
        className={`flex items-center justify-end gap-3 text-foreground/65 sm:gap-3.5 lg:min-w-45 lg:flex-1 lg:basis-0 ${
          hasTrack ? "shrink-0" : "flex-1"
        }`}
      >
        {/* Now Playing View (Side Canvas with Music Video) */}
        <button
          type="button"
          disabled={!hasTrack}
          onClick={toggleSidebarPanel}
          className={`relative cursor-pointer transition-colors disabled:cursor-default disabled:text-foreground/30 ${
            hasTrack && panelMode === "sidebar" ? "text-[#FF4EB8]" : "hover:text-foreground"
          }`}
          aria-label={t("nowPlayingView")}
          title={t("nowPlayingView")}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
            <path d="M11.196 8 6 5v6l5.196-3z" />
            <path d="M15.002 1.75A1.75 1.75 0 0 0 13.252 0H2.75A1.75 1.75 0 0 0 1 1.75v12.5c0 .966.784 1.75 1.75 1.75h10.502a1.75 1.75 0 0 0 1.75-1.75V1.75zm-1.75-.25a.25.25 0 0 1 .25.25v12.5a.25.25 0 0 1-.25.25H2.75a.25.25 0 0 1-.25-.25V1.75a.25.25 0 0 1 .25-.25h10.502z" />
          </svg>
          {hasTrack && panelMode === "sidebar" && (
            <span className="absolute -bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[#FF4EB8]" />
          )}
        </button>

        {/* Lyrics shortcut */}
        <button
          type="button"
          disabled={!hasTrack || !lyrics}
          onClick={scrollToLyrics}
          className="hidden cursor-pointer transition-colors hover:text-foreground disabled:cursor-default disabled:text-foreground/30 lg:block"
          aria-label={t("lyrics")}
          title={t("lyrics")}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 fill-current">
            <path d="M13.426 2.574a2.831 2.831 0 0 0-4.797 1.55l3.247 3.247a2.831 2.831 0 0 0 1.55-4.797zM10.5 8.118l-2.619-2.62A63303.13 63303.13 0 0 0 4.74 9.075L2.065 12.12a1.287 1.287 0 0 0 1.816 1.816l3.06-2.688 3.56-3.129zM7.12 4.094a4.331 4.331 0 1 1 4.786 4.786l-3.974 3.493-3.06 2.689a2.787 2.787 0 0 1-3.933-3.933l2.676-3.045 3.505-3.99z" />
          </svg>
        </button>

        {/* Volume */}
        <div className="hidden items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleMute}
            className="cursor-pointer transition-colors hover:text-foreground"
            aria-label={isMuted ? t("unmute") : t("mute")}
            title={isMuted ? t("unmute") : t("mute")}
          >
            {effectiveVolume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : effectiveVolume < 50 ? (
              <Volume1 className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <div className="group relative flex h-3 w-24 items-center">
            <div className="h-1 w-full overflow-hidden rounded-full bg-foreground/20">
              <div
                style={{ width: `${effectiveVolume}%` }}
                className="h-full rounded-full bg-foreground transition-colors group-hover:bg-[#FF4EB8]"
              />
            </div>
            <span
              style={{ left: `${effectiveVolume}%` }}
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-white opacity-0 shadow-md ring-1 ring-black/20 transition-opacity group-hover:opacity-100"
            />
            <input
              type="range"
              min={0}
              max={100}
              value={effectiveVolume}
              onChange={(e) => setVolume(Number(e.target.value))}
              aria-label="Volume"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
