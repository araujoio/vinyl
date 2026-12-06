"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { usePlayer } from "@/context/player-context";
import { Link } from "@/i18n/navigation";
import type { ArtistDiscographyAlbum } from "@/services/deezer";

type DiscographyFilter = "all" | "album" | "single" | "compile";

export function ArtistDiscography({
  discography,
  artistName,
}: {
  discography: ArtistDiscographyAlbum[];
  artistName: string;
}) {
  const t = useTranslations("Artist");
  const { playCollection } = usePlayer();
  const [activeFilter, setActiveFilter] = useState<DiscographyFilter>("all");

  // Determine available tabs
  const hasAlbums = discography.some((item) => item.recordType === "album");
  const hasSingles = discography.some(
    (item) => item.recordType === "single" || item.recordType === "ep"
  );
  const hasCompilations = discography.some((item) => item.recordType === "compile");

  const filteredReleases = useMemo(() => {
    if (activeFilter === "all") return discography;
    if (activeFilter === "album") {
      return discography.filter((item) => item.recordType === "album");
    }
    if (activeFilter === "single") {
      return discography.filter((item) => item.recordType === "single" || item.recordType === "ep");
    }
    if (activeFilter === "compile") {
      return discography.filter((item) => item.recordType === "compile");
    }
    return discography;
  }, [activeFilter, discography]);

  if (discography.length === 0) return null;

  const latestReleaseId = discography[0]?.id;

  const handlePlayAlbum = (album: ArtistDiscographyAlbum) => {
    playCollection({
      kind: "album",
      id: album.id,
      title: album.title,
      artist: artistName,
      coverUrl: album.coverUrl,
    });
  };

  const getRecordTypeLabel = (recordType: string) => {
    if (recordType === "album") return t("album");
    if (recordType === "single") return t("single");
    if (recordType === "ep") return t("ep");
    if (recordType === "compile") return t("compilation");
    return t("album");
  };

  return (
    <section className="space-y-4">
      {/* Header with Title and "Show all" */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
          {t("discography")}
        </h2>
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className="text-[13.5px] font-semibold text-neutral-600 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
        >
          {t("showAll")}
        </button>
      </div>

      {/* Filter Tabs (matching Spotify & Image 4) */}
      <div className="flex flex-wrap items-center gap-2 pt-1 pb-2">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
            activeFilter === "all"
              ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
          }`}
        >
          {t("popularReleases")}
        </button>

        {hasAlbums && (
          <button
            type="button"
            onClick={() => setActiveFilter("album")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              activeFilter === "album"
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
            }`}
          >
            {t("albums")}
          </button>
        )}

        {hasSingles && (
          <button
            type="button"
            onClick={() => setActiveFilter("single")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              activeFilter === "single"
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
            }`}
          >
            {t("singlesAndEPs")}
          </button>
        )}

        {hasCompilations && (
          <button
            type="button"
            onClick={() => setActiveFilter("compile")}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              activeFilter === "compile"
                ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                : "bg-black/5 text-neutral-700 hover:bg-black/10 dark:bg-white/10 dark:text-neutral-300 dark:hover:bg-white/15"
            }`}
          >
            {t("compilations")}
          </button>
        )}
      </div>

      {/* Grid of Release Cards */}
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {filteredReleases.map((item) => {
          const isLatest = item.id === latestReleaseId;
          const typeLabel = getRecordTypeLabel(item.recordType);

          return (
            <div key={item.id} className="group relative">
              <Link href={`/album/${item.id}`} className="block cursor-pointer focus:outline-none">
                {/* Cover with Play Button on Hover */}
                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[3px] bg-neutral-200 shadow-xs dark:bg-neutral-800">
                  {item.coverUrl && (
                    <Image
                      src={item.coverUrl}
                      alt={item.title}
                      fill
                      quality={90}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22vw"
                      className="object-cover object-[50%_25%]"
                    />
                  )}
                  {/* Floating Play Button */}
                  <button
                    type="button"
                    aria-label={t("play")}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handlePlayAlbum(item);
                    }}
                    className="absolute right-2.5 bottom-2.5 flex h-11 w-11 translate-y-2 cursor-pointer items-center justify-center rounded-full bg-[#FF4EB8] text-[#11001F] opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105"
                  >
                    <Play className="ml-0.5 h-5 w-5 fill-current" />
                  </button>
                </div>

                {/* Title & Release Info */}
                <div className="mt-2 text-left">
                  <h3 className="truncate text-[13.5px] leading-snug font-bold text-neutral-900 group-hover:underline dark:text-white">
                    {item.title}
                  </h3>

                  <p className="mt-0.5 truncate text-[12.5px] leading-tight font-medium text-neutral-500 dark:text-neutral-400">
                    {isLatest
                      ? `${t("latestRelease")} • ${typeLabel}`
                      : item.releaseYear
                        ? `${item.releaseYear} • ${typeLabel}`
                        : typeLabel}
                  </p>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}
