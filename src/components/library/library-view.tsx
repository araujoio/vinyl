"use client";

import { ArrowUpDown, Heart, LayoutGrid, List, Plus, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "@/i18n/navigation";

type LibraryViewMode = "list" | "grid";

export function LibraryView() {
  const t = useTranslations("Sidebar");
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<LibraryViewMode>("list");

  const handleCreatePlaylist = () => {
    if (isAuthenticated) {
      // TODO: Create playlist when authenticated
    } else {
      router.push("/login");
    }
  };

  const likedSongsTitle = t("likedSongs");
  const normalizedQuery = query.trim().toLowerCase();
  const showLikedSongs =
    isAuthenticated &&
    (!normalizedQuery || likedSongsTitle.toLowerCase().includes(normalizedQuery));

  return (
    <div className="flex min-h-[65dvh] flex-col space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          {t("yourLibrary")}
        </h1>
        <button
          type="button"
          onClick={handleCreatePlaylist}
          aria-label={t("createPlaylist")}
          title={t("createPlaylist")}
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-foreground transition-colors hover:bg-neutral-200 dark:bg-white/10 dark:hover:bg-white/15"
        >
          <Plus className="h-5 w-5" strokeWidth={2.2} />
        </button>
      </div>

      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-neutral-500 dark:text-neutral-400"
          strokeWidth={2}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("searchPlaceholder")}
          className="h-10 w-full rounded-full bg-neutral-100 pr-9 pl-10 text-[13.5px] font-medium text-foreground outline-none ring-foreground/60 transition-shadow placeholder:text-neutral-500 focus:ring-2 dark:bg-[#242424] dark:placeholder:text-neutral-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={t("clearSearch")}
            className="absolute right-3 text-neutral-400 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Sort & View Mode Row (Recentes + List/Grid toggle) */}
      <div className="flex items-center justify-between px-0.5 text-[13px] font-medium text-neutral-600 dark:text-neutral-300">
        <span className="inline-flex items-center gap-1.5">
          <ArrowUpDown className="h-4 w-4" strokeWidth={2} />
          <span>{t("recents")}</span>
        </span>

        <button
          type="button"
          onClick={() => setViewMode((prev) => (prev === "list" ? "grid" : "list"))}
          aria-label={viewMode === "list" ? t("defaultList") : t("compactList")}
          title={viewMode === "list" ? t("defaultList") : t("compactList")}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-300 dark:hover:bg-white/10"
        >
          {viewMode === "list" ? (
            <LayoutGrid className="h-4.5 w-4.5" strokeWidth={2} />
          ) : (
            <List className="h-4.5 w-4.5" strokeWidth={2} />
          )}
        </button>
      </div>

      {!isAuthenticated ? (
        <div className="rounded-xl bg-neutral-100 p-6 dark:bg-white/6">
          <h2 className="text-base font-bold text-foreground">{t("createFirstPlaylistTitle")}</h2>
          <p className="mt-1.5 text-sm text-neutral-600 dark:text-neutral-400">
            {t("createFirstPlaylistDesc")}
          </p>
          <button
            type="button"
            onClick={handleCreatePlaylist}
            className="mt-4 inline-flex cursor-pointer items-center rounded-full bg-foreground px-5 py-2 text-[13px] font-bold text-background transition-transform hover:scale-105 active:scale-95"
          >
            {t("createPlaylistBtn")}
          </button>
        </div>
      ) : showLikedSongs ? (
        <div
          className={viewMode === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3" : "space-y-2"}
        >
          <div
            className={
              viewMode === "grid"
                ? "flex flex-col rounded-lg p-2.5 transition-colors hover:bg-neutral-100 dark:hover:bg-white/8"
                : "flex items-center gap-3.5 rounded-lg p-2.5 transition-colors hover:bg-neutral-100 dark:hover:bg-white/8"
            }
          >
            <div
              className={`flex shrink-0 items-center justify-center rounded-md bg-linear-to-br from-[#450af5] via-[#7c74e8] to-[#c4efd9] ${
                viewMode === "grid" ? "aspect-square w-full" : "h-14 w-14"
              }`}
            >
              <Heart
                className={`${
                  viewMode === "grid" ? "h-10 w-10" : "h-6 w-6"
                } fill-white text-white drop-shadow-xs`}
              />
            </div>
            <div className={viewMode === "grid" ? "mt-2.5 min-w-0" : "min-w-0 flex-1"}>
              <p className="truncate text-[15px] font-semibold text-foreground">
                {likedSongsTitle}
              </p>
              <p className="mt-0.5 truncate text-[13px] text-neutral-500 dark:text-neutral-400">
                {t("playlistZeroSongs")}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-12 text-center">
          <h2 className="text-base font-bold text-foreground">
            {t("notFoundTitle", { query: query.trim() })}
          </h2>
          <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
            {t("notFoundDescription")}
          </p>
        </div>
      )}
    </div>
  );
}
