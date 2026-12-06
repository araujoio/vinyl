"use client";

import { CheckCircle2, CirclePlus, ExternalLink, Loader2, Play, UserPlus, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { OverlayScrollArea } from "@/components/ui/overlay-scroll-area";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";

export function NowPlayingPanel() {
  const t = useTranslations("WebPlayer");
  const tSidebar = useTranslations("Sidebar");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const {
    currentTrack,
    contextTitle,
    queue,
    currentIndex,
    isLoadingVideo,
    videoError,
    currentTime,
    panelMode,
    activeVideoId,
    lyrics,
    artistSummary,
    setPanelMode,
    seekTo,
    playTrack,
    isTrackSaved,
    toggleSaveTrack,
    registerVideoHost,
    registerVideoFrame,
  } = usePlayer();

  const [isLyricsExpanded, setIsLyricsExpanded] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const previewScrollRef = useRef<HTMLDivElement>(null);

  const isSidebarOpen = Boolean(currentTrack) && panelMode === "sidebar";
  const saved = isAuthenticated && currentTrack ? isTrackSaved(currentTrack.id) : false;

  const activeLyricIndex = useMemo(() => {
    if (!lyrics?.synced || lyrics.lines.length === 0) return -1;
    let idx = -1;
    for (let i = 0; i < lyrics.lines.length; i++) {
      if (currentTime + 0.35 >= lyrics.lines[i].time) {
        idx = i;
      } else {
        break;
      }
    }
    return idx;
  }, [currentTime, lyrics]);

  // Keep the active line smoothly centered inside the fixed-height container
  // without moving or resizing the parent sidebar
  useEffect(() => {
    if (activeLyricIndex < 0 || !previewScrollRef.current) return;
    const activeEl = previewScrollRef.current.querySelector(
      `[data-lyric-index="${activeLyricIndex}"]`
    ) as HTMLElement | null;
    if (activeEl) {
      const container = previewScrollRef.current;
      const targetScroll =
        activeEl.offsetTop -
        container.offsetTop -
        container.clientHeight / 2 +
        activeEl.clientHeight / 2;
      container.scrollTo({
        top: Math.max(0, targetScroll),
        behavior: "smooth",
      });
    }
  }, [activeLyricIndex]);

  const nextInQueue = queue.length > 1 ? queue[(currentIndex + 1) % queue.length] : null;

  const handleAddFriends = () => {
    if (isAuthenticated) {
      // TODO: Open friends modal / fetch friends activity when authenticated
    } else {
      router.push("/login");
    }
  };

  return (
    <aside
      aria-label={isSidebarOpen ? t("nowPlayingView") : tSidebar("friendsActivity")}
      className={
        isSidebarOpen
          ? "relative h-full w-94 shrink-0 overflow-hidden border-l border-black/6 bg-background transition-[width] duration-300 ease-in-out xl:w-104 max-lg:fixed max-lg:top-16 sm:max-lg:top-20 max-lg:right-0 max-lg:bottom-18 md:max-lg:bottom-22 max-lg:z-40 max-lg:w-96 max-lg:max-w-full max-md:w-full max-md:border-l-0 max-lg:border-l max-lg:border-black/8 max-lg:shadow-2xl dark:border-white/8 dark:max-lg:border-white/8"
          : "h-full w-0 shrink-0 overflow-hidden border-none transition-[width] duration-300 ease-in-out lg:w-20"
      }
    >
      {!isSidebarOpen && (
        <div className="hidden h-full w-20 flex-col items-center px-2 py-7 lg:flex">
          <button
            type="button"
            onClick={handleAddFriends}
            title={tSidebar("addFriends")}
            aria-label={tSidebar("addFriends")}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-300 dark:hover:bg-white/10"
          >
            <UserPlus className="h-5 w-5" strokeWidth={2} />
          </button>

          {/* TODO: Fetch and render friends avatars below when backend friends service is connected */}
        </div>
      )}
      <OverlayScrollArea
        className={
          isSidebarOpen ? "h-full overflow-y-auto px-6 pt-7 pb-10" : "h-0 w-0 overflow-hidden"
        }
      >
        {/* Top Context Header (Sidebar mode only) */}
        {isSidebarOpen && currentTrack && (
          <div className="mb-6 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[15.5px] font-bold tracking-tight text-foreground">
                {contextTitle || currentTrack.album || t("playingNow")}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setPanelMode("mini")}
              title={t("closePanel")}
              aria-label={t("closePanel")}
              className="-mr-1.5 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-400 dark:hover:bg-white/10"
            >
              <X className="h-4.5 w-4.5" strokeWidth={2} />
            </button>
          </div>
        )}

        {/* Minimalist Video Stage at the Top (replaces static cover) */}
        <div
          ref={registerVideoFrame}
          className="group/video relative aspect-video w-full shrink-0 overflow-hidden bg-black shadow-md ring-1 ring-black/10 dark:ring-white/10"
        >
          {/* IFrame Host - scaled slightly to crop out the YouTube top and bottom overlay bars */}
          <div className="pointer-events-none absolute -inset-x-2 -top-14 -bottom-14 overflow-hidden">
            <div ref={registerVideoHost} className="h-full w-full" />
          </div>

          {/* Clean Official YouTube Attribution Badge (shows smoothly only on hover) */}
          <div className="pointer-events-none absolute right-2.5 bottom-2.5 z-20 flex items-center gap-1 rounded bg-black/60 px-2 py-0.5 opacity-0 backdrop-blur-xs transition-opacity duration-200 group-hover/video:opacity-100">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-3.5 w-3.5 fill-[#FF0000]">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
            <span className="text-[10px] font-bold tracking-tight text-white/90">YouTube</span>
          </div>

          {/* Minimalist Shimmer / Loader before YouTube iframe mounts */}
          {currentTrack && !activeVideoId && isLoadingVideo && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-black/85 p-4 text-center text-white">
              {currentTrack.coverUrl && (
                <Image
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  fill
                  sizes="380px"
                  className="object-cover opacity-30 blur-xs"
                />
              )}
              <Loader2 className="relative z-10 h-6 w-6 animate-spin text-[#FF4EB8]" />
              <span className="relative z-10 text-[11px] font-semibold tracking-wide text-white/90">
                {t("loadingVideo")}
              </span>
            </div>
          )}

          {/* Clean minimal fallback if video is unavailable */}
          {currentTrack && videoError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-neutral-950 p-4 text-center text-white">
              <p className="text-xs font-medium text-neutral-400">{t("videoUnavailable")}</p>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${currentTrack.artist} ${currentTrack.title}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 bg-[#FF4EB8] px-3 py-1 text-[11px] font-bold text-[#11001F] transition-transform hover:scale-105"
              >
                <span>{t("watchOnYoutube")}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>

        {/* Sidebar Canvas Details: Track Info + Lyrics Preview + Queue */}
        {isSidebarOpen && currentTrack && (
          <div className="mt-6 flex flex-col gap-7">
            {/* Song Title, Artist & Save Button */}
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="line-clamp-2 text-[20px] leading-tight font-bold tracking-tight text-foreground">
                  {currentTrack.title}
                </h3>
                <p className="truncate font-noto text-[14px] text-neutral-500 dark:text-neutral-400">
                  {currentTrack.artist}
                </p>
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
                className="shrink-0 cursor-pointer text-neutral-400 transition-colors hover:text-[#FF4EB8]"
              >
                {saved ? (
                  <CheckCircle2 className="h-6 w-6 fill-[#FF4EB8] text-background" />
                ) : (
                  <CirclePlus className="h-6 w-6" />
                )}
              </button>
            </div>

            {/* Lyrics Preview Card — Sharp pink square */}
            {(lyrics || isLoadingVideo) && (
              <section
                id="vinyl-lyrics-card"
                className="overflow-hidden bg-[#FF4EB8] p-6 text-[#11001F] shadow-xs"
              >
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h3 className="text-[13.5px] font-bold tracking-tight text-[#11001F]">
                    {t("lyricsPreview")}
                  </h3>
                  {lyrics && lyrics.lines.length > 4 && (
                    <button
                      type="button"
                      onClick={() => setIsLyricsExpanded((prev) => !prev)}
                      className="cursor-pointer bg-[#11001F]/12 px-3 py-1.5 text-[11.5px] font-bold text-[#11001F] transition-colors hover:bg-[#11001F]/22"
                    >
                      {isLyricsExpanded ? t("showLessLyrics") : t("showFullLyrics")}
                    </button>
                  )}
                </div>

                {lyrics && lyrics.lines.length > 0 ? (
                  <div
                    ref={previewScrollRef}
                    className={`space-y-3.5 pr-1.5 scroll-smooth ${
                      isLyricsExpanded ? "max-h-96 overflow-y-auto" : "h-48 overflow-y-hidden"
                    }`}
                  >
                    {lyrics.lines.map((line, index) => {
                      const isActive =
                        lyrics.synced &&
                        (index === activeLyricIndex || (activeLyricIndex === -1 && index === 0));
                      return (
                        <button
                          key={`${line.time}-${line.text}`}
                          type="button"
                          data-lyric-index={index}
                          onClick={() => {
                            if (lyrics.synced && line.time >= 0) {
                              seekTo(line.time);
                            }
                          }}
                          className={`block w-full text-left text-[16.5px] leading-relaxed font-extrabold tracking-tight transition-colors ${
                            lyrics.synced && line.time >= 0
                              ? "cursor-pointer hover:text-[#11001F]"
                              : "cursor-default"
                          } ${
                            lyrics.synced
                              ? isActive
                                ? "text-[#11001F]"
                                : "text-[#11001F]/45"
                              : "text-[#11001F]/90"
                          }`}
                        >
                          {line.text}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-3 py-1">
                    <div className="h-4 w-3/5 animate-pulse bg-[#11001F]/20" />
                    <div className="h-4 w-4/5 animate-pulse bg-[#11001F]/15" />
                    <div className="h-4 w-2/5 animate-pulse bg-[#11001F]/10" />
                  </div>
                )}
              </section>
            )}

            {/* "About the artist" Card - Inspired by Spotify */}
            {artistSummary && (
              <section className="overflow-hidden rounded-xl bg-neutral-100 shadow-sm dark:bg-[#181818]">
                {/* Artist Banner / Picture with Title overlay */}
                <div className="relative aspect-16/10 w-full overflow-hidden bg-neutral-800">
                  {artistSummary.avatarUrl && (
                    <Image
                      src={artistSummary.avatarUrl}
                      alt={artistSummary.name}
                      fill
                      sizes="380px"
                      className="object-cover"
                    />
                  )}
                  {/* Subtle top-to-bottom dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
                  <span className="absolute top-4 left-4 z-10 text-[13.5px] font-bold text-white drop-shadow-sm">
                    {t("aboutTheArtist")}
                  </span>
                </div>

                {/* Artist Content Details */}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="truncate text-[16px] font-bold text-foreground">
                          {artistSummary.name}
                        </h4>
                        <svg
                          className="h-3.5 w-3.5 shrink-0 fill-[#FF4EB8] text-[#11001F]"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                        </svg>
                      </div>
                      {typeof artistSummary.nbFan === "number" && (
                        <p className="mt-1 font-noto text-[13px] font-medium text-neutral-500 dark:text-neutral-400">
                          {artistSummary.nbFan.toLocaleString("pt-BR")} {t("monthlyListeners")}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!isAuthenticated) {
                          router.push("/login");
                          return;
                        }
                        setIsFollowing((prev) => !prev);
                      }}
                      className={`shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[12.5px] font-bold transition-all hover:scale-105 ${
                        isFollowing
                          ? "border-[#FF4EB8] text-[#FF4EB8]"
                          : "border-neutral-400 text-foreground hover:border-foreground"
                      }`}
                    >
                      {isFollowing ? t("following") : t("follow")}
                    </button>
                  </div>

                  {artistSummary.bio && (
                    <p className="mt-3.5 line-clamp-3 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                      {artistSummary.bio}
                    </p>
                  )}
                </div>
              </section>
            )}

            {/* Next in Queue Card */}
            {nextInQueue && nextInQueue.id !== currentTrack.id && (
              <section className="bg-neutral-100/90 p-5 dark:bg-white/7">
                <div className="mb-3.5 flex items-center justify-between">
                  <h3 className="text-[13.5px] font-bold text-foreground">{t("upNext")}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => playTrack(nextInQueue, { queue, contextTitle })}
                  className="group flex w-full cursor-pointer items-center gap-3.5 p-2 text-left transition-colors hover:bg-neutral-200/70 dark:hover:bg-white/11"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-neutral-200 dark:bg-neutral-800">
                    {nextInQueue.coverUrl && (
                      <Image
                        src={nextInQueue.coverUrl}
                        alt={nextInQueue.title}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                      <Play className="ml-0.5 h-4 w-4 fill-white text-white" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="truncate text-[14px] font-semibold text-foreground group-hover:underline">
                      {nextInQueue.title}
                    </p>
                    <p className="truncate font-noto text-[12.5px] text-neutral-500 dark:text-neutral-400">
                      {nextInQueue.artist}
                    </p>
                  </div>
                </button>
              </section>
            )}
          </div>
        )}
      </OverlayScrollArea>
    </aside>
  );
}
