"use client";

import { Check, MoreHorizontal, Pause, Play, Share2, Shuffle } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";
import type { ArtistProfileData } from "@/services/deezer";

export function ArtistHero({ artist }: { artist: ArtistProfileData }) {
  const t = useTranslations("Artist");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { currentTrack, isPlaying, playCollection, togglePlay, toggleShuffle, isShuffle } =
    usePlayer();

  const [isFollowing, setIsFollowing] = useState(false);
  const [showCopiedToast, setShowCopiedToast] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Check if current playing collection or track belongs to this artist
  const isCurrentArtistPlaying =
    isPlaying &&
    (currentTrack?.artist?.toLowerCase() === artist.name.toLowerCase() ||
      artist.topTracks.some((t) => t.id === currentTrack?.id));

  const handlePlayArtist = () => {
    if (isCurrentArtistPlaying) {
      togglePlay();
      return;
    }

    playCollection({
      kind: "artist",
      id: artist.id,
      title: artist.name,
      artist: artist.name,
      coverUrl: artist.avatarUrl,
    });
  };

  const handleShufflePlay = () => {
    if (!isShuffle) {
      toggleShuffle();
    }
    playCollection({
      kind: "artist",
      id: artist.id,
      title: artist.name,
      artist: artist.name,
      coverUrl: artist.avatarUrl,
    });
  };

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setShowCopiedToast(true);
      setShowMenu(false);
      setTimeout(() => setShowCopiedToast(false), 2500);
    }
  };

  return (
    <div className="relative">
      {/* Copied toast notification */}
      {showCopiedToast && (
        <div className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-neutral-900 px-4 py-2 text-[13px] font-medium text-white shadow-xl dark:bg-white dark:text-neutral-900 animate-in fade-in slide-in-from-top-2">
          {t("copiedLink")}
        </div>
      )}

      {/* Header Profile Layout (Hero) */}
      <div className="flex flex-col gap-6 pt-4 pb-8 sm:flex-row sm:items-center sm:gap-8 md:gap-10">
        {/* Large circular avatar */}
        <div className="relative h-40 w-40 shrink-0 overflow-hidden rounded-full bg-neutral-200 sm:h-52 sm:w-52 md:h-60 md:w-60 dark:bg-neutral-800">
          {artist.avatarUrl && (
            <Image
              src={artist.avatarUrl}
              alt={artist.name}
              fill
              quality={90}
              priority
              sizes="(max-width: 640px) 160px, (max-width: 768px) 208px, 240px"
              className="object-cover"
            />
          )}
        </div>

        {/* Profile metadata */}
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-xs">
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span className="text-[13px] font-semibold">{t("verifiedArtist")}</span>
          </div>

          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl md:text-6xl lg:text-7xl dark:text-white">
            {artist.name}
          </h1>

          <p className="mt-2 text-[14px] font-medium text-neutral-600 dark:text-neutral-300">
            {artist.nbFan.toLocaleString("pt-BR")}{" "}
            {artist.nbFan > 100000 ? t("monthlyListeners") : t("fans")}
          </p>
        </div>
      </div>

      {/* Action Bar (Play, Shuffle, Follow, More) */}
      <div className="flex items-center gap-4 py-3 sm:gap-6">
        {/* Big circular Play/Pause Button */}
        <button
          type="button"
          onClick={handlePlayArtist}
          aria-label={isCurrentArtistPlaying ? t("pause") : t("play")}
          className="flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
        >
          {isCurrentArtistPlaying ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="ml-1 h-6 w-6 fill-current" />
          )}
        </button>

        {/* Shuffle Button */}
        <button
          type="button"
          onClick={handleShufflePlay}
          aria-label={t("shuffle")}
          className={`cursor-pointer rounded-full p-2.5 transition-colors ${
            isShuffle
              ? "text-[#FF4EB8]"
              : "text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          }`}
        >
          <Shuffle className="h-6 w-6" strokeWidth={2.2} />
        </button>

        {/* Follow / Following Button */}
        <button
          type="button"
          onClick={() => {
            if (!isAuthenticated) {
              router.push("/login");
              return;
            }
            setIsFollowing((prev) => !prev);
          }}
          className={`cursor-pointer rounded-full border px-4.5 py-1.5 text-[13px] font-bold transition-all duration-200 hover:scale-105 ${
            isFollowing
              ? "border-[#FF4EB8] text-[#FF4EB8]"
              : "border-neutral-400 text-neutral-900 hover:border-neutral-900 dark:border-white/30 dark:text-white dark:hover:border-white"
          }`}
        >
          {isFollowing ? t("following") : t("follow")}
        </button>

        {/* More Options Button */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowMenu((prev) => !prev)}
            aria-label={t("moreOptions", { name: artist.name })}
            className="cursor-pointer rounded-full p-2 text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
          >
            <MoreHorizontal className="h-6 w-6" />
          </button>

          {/* More options dropdown menu */}
          {showMenu && (
            <div className="absolute top-10 left-0 z-30 w-52 rounded-xl border border-black/8 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#242424]">
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-neutral-700 transition-colors hover:bg-black/5 dark:text-neutral-200 dark:hover:bg-white/10"
              >
                <Share2 className="h-4 w-4" />
                <span>{t("copyLink")}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
