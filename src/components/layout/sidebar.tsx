"use client";

import {
  AlignJustify,
  Heart,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  Pin,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { OverlayScrollArea } from "@/components/ui/overlay-scroll-area";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "@/i18n/navigation";

type LibraryViewMode = "default" | "compact";

export function Sidebar() {
  const t = useTranslations("Sidebar");
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [viewMode, setViewMode] = useState<LibraryViewMode>("compact");
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const handleCreatePlaylist = () => {
    if (isAuthenticated) {
      // TODO: Create playlist when authenticated
    } else {
      router.push("/login");
    }
  };

  useEffect(() => {
    if (isSearchExpanded) {
      searchInputRef.current?.focus();
    }
  }, [isSearchExpanded]);

  useEffect(() => {
    const handleToggleMobile = () => {
      setIsMobileOpen((prev) => !prev);
      setIsCollapsed(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };
    window.addEventListener("vinyl:toggle-mobile-sidebar", handleToggleMobile);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("vinyl:toggle-mobile-sidebar", handleToggleMobile);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const likedSongsTitle = t("likedSongs");
  const normalizedQuery = libraryQuery.trim().toLowerCase();
  const showLikedSongs =
    isAuthenticated &&
    (!normalizedQuery || likedSongsTitle.toLowerCase().includes(normalizedQuery));

  return (
    <>
      {isMobileOpen && (
        <button
          type="button"
          aria-label={t("yourLibrary")}
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[1px] md:hidden"
        />
      )}
      <aside
        className={`h-full min-w-0 shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out ${
          isMobileOpen
            ? "fixed top-16 bottom-18 left-0 z-50 block w-72 border-r border-black/10 bg-background shadow-2xl sm:top-20 md:static md:z-auto md:border-r-0 md:shadow-none dark:border-white/10"
            : "relative hidden md:block"
        } ${isCollapsed && !isMobileOpen ? "w-20" : "w-68"}`}
      >
        <div
          inert={!isCollapsed}
          aria-hidden={!isCollapsed}
          className={`absolute inset-y-0 left-0 flex w-20 flex-col items-center overflow-y-auto py-7 px-2 transition-opacity duration-300 ease-in-out ${
            isCollapsed ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => setIsCollapsed(false)}
            title={t("yourLibrary")}
            aria-label={t("yourLibrary")}
            className="mb-5 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-300 dark:hover:bg-white/10"
          >
            <PanelLeftOpen className="h-5 w-5" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={handleCreatePlaylist}
            title={t("createPlaylist")}
            aria-label={t("createPlaylist")}
            className="mb-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-400 dark:hover:bg-white/10"
          >
            <Plus className="h-4.5 w-4.5" strokeWidth={2.2} />
          </button>

          {isAuthenticated && showLikedSongs && (
            <div
              title={likedSongsTitle}
              className="group flex cursor-pointer items-center justify-center rounded-lg p-1.5 transition-colors hover:bg-neutral-200/70 dark:hover:bg-white/11"
            >
              <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-linear-to-br from-[#450af5] via-[#7c74e8] to-[#c4efd9]">
                <Heart className="h-5 w-5 fill-white text-white drop-shadow-xs" />
              </div>
            </div>
          )}
        </div>

        <div
          inert={isCollapsed}
          aria-hidden={isCollapsed}
          className={`absolute inset-y-0 left-0 flex w-68 flex-col overflow-hidden py-7 pr-2 pl-6 transition-opacity duration-300 ease-in-out ${
            isCollapsed ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
          }`}
        >
          <section className="flex min-h-0 flex-1 flex-col">
            <div className="mb-5 flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5 text-neutral-700 dark:text-neutral-200">
                <button
                  type="button"
                  onClick={() => {
                    if (isMobileOpen) {
                      setIsMobileOpen(false);
                    } else {
                      setIsCollapsed(true);
                    }
                  }}
                  title={t("yourLibrary")}
                  aria-label={t("yourLibrary")}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-300 dark:hover:bg-white/10"
                >
                  <PanelLeftClose className="h-5 w-5" strokeWidth={2} />
                </button>
                <h2 className="text-[15.5px] font-bold tracking-tight">{t("yourLibrary")}</h2>
              </div>

              <button
                type="button"
                onClick={handleCreatePlaylist}
                title={t("createPlaylist")}
                aria-label={t("createPlaylist")}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground dark:text-neutral-400 dark:hover:bg-white/10"
              >
                <Plus className="h-4.5 w-4.5" strokeWidth={2.2} />
              </button>
            </div>

            {isAuthenticated && (
              <div className="mb-4 flex items-center justify-between gap-2 px-1">
                <div
                  className={`flex h-8.5 items-center overflow-hidden rounded-md transition-all duration-200 ${
                    isSearchExpanded
                      ? "flex-1 bg-neutral-100 px-2.5 dark:bg-white/7"
                      : "w-8.5 bg-transparent"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setIsSearchExpanded(true)}
                    aria-label={t("searchPlaceholder")}
                    className={`flex shrink-0 items-center justify-center text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 ${
                      isSearchExpanded
                        ? "mr-2 h-4 w-4"
                        : "h-8.5 w-8.5 rounded-full hover:bg-neutral-100 dark:hover:bg-white/10"
                    }`}
                  >
                    <Search className="h-4 w-4" strokeWidth={2} />
                  </button>

                  {isSearchExpanded && (
                    <>
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={libraryQuery}
                        onChange={(e) => setLibraryQuery(e.target.value)}
                        onBlur={() => {
                          if (!libraryQuery.trim()) {
                            setIsSearchExpanded(false);
                          }
                        }}
                        placeholder={t("searchPlaceholder")}
                        className="w-full bg-transparent text-[13px] font-medium text-foreground outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
                      />
                      {libraryQuery && (
                        <button
                          type="button"
                          onClick={() => {
                            setLibraryQuery("");
                            searchInputRef.current?.focus();
                          }}
                          aria-label={t("clearSearch")}
                          className="ml-1.5 text-neutral-400 hover:text-foreground"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                  {!isSearchExpanded && (
                    <span className="text-[13px] font-medium text-neutral-500 dark:text-neutral-400">
                      {t("recents")}
                    </span>
                  )}

                  <div className="flex items-center rounded-lg bg-neutral-100 p-1 dark:bg-[#1f1f1f]">
                    <button
                      type="button"
                      onClick={() => setViewMode("compact")}
                      aria-label={t("compactList")}
                      title={t("compactList")}
                      className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-md transition-colors ${
                        viewMode === "compact"
                          ? "bg-white text-[#FF4EB8] shadow-2xs dark:bg-[#333333]"
                          : "text-neutral-500 hover:text-foreground dark:text-neutral-300"
                      }`}
                    >
                      <AlignJustify className="h-4 w-4" strokeWidth={2} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setViewMode("default")}
                      aria-label={t("defaultList")}
                      title={t("defaultList")}
                      className={`flex h-7 w-8 cursor-pointer items-center justify-center rounded-md transition-colors ${
                        viewMode === "default"
                          ? "bg-white text-[#FF4EB8] shadow-2xs dark:bg-[#333333]"
                          : "text-neutral-500 hover:text-foreground dark:text-neutral-300"
                      }`}
                    >
                      <List className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            <OverlayScrollArea className="min-h-0 flex-1 overflow-y-auto pr-1">
              <div className="flex flex-col gap-3">
                <div className="flex flex-col rounded-xl bg-neutral-100/90 p-4 dark:bg-[#1f1f1f]">
                  <p className="text-[14.5px] font-bold text-foreground">
                    {t("createFirstPlaylistTitle")}
                  </p>
                  <p className="mt-1 text-[13px] font-medium leading-relaxed text-neutral-600 dark:text-neutral-300">
                    {t("createFirstPlaylistDesc")}
                  </p>
                  <button
                    type="button"
                    onClick={handleCreatePlaylist}
                    className="mt-4 w-fit cursor-pointer rounded-full bg-foreground px-4 py-1.5 text-[13px] font-bold text-background transition-opacity hover:opacity-90 active:opacity-80"
                  >
                    {t("createPlaylistBtn")}
                  </button>
                </div>

                {isAuthenticated &&
                  (showLikedSongs ? (
                    viewMode === "default" ? (
                      <div className="group flex cursor-pointer items-center gap-3.5 rounded-lg bg-neutral-100/90 p-2.5 transition-colors hover:bg-neutral-200/70 dark:bg-white/7 dark:hover:bg-white/11">
                        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-linear-to-br from-[#450af5] via-[#7c74e8] to-[#c4efd9]">
                          <Heart className="h-5 w-5 fill-white text-white drop-shadow-xs" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14.5px] font-bold text-foreground">
                            {likedSongsTitle}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-neutral-500 dark:text-neutral-400">
                            <Pin className="h-3.5 w-3.5 shrink-0 rotate-45 fill-[#FF4EB8] text-[#FF4EB8]" />
                            <span className="truncate">{t("playlistZeroSongs")}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="group flex cursor-pointer items-center gap-2.5 rounded-lg bg-neutral-100/90 px-3 py-2.5 transition-colors hover:bg-neutral-200/70 dark:bg-white/7 dark:hover:bg-white/11">
                        <Pin className="h-3.5 w-3.5 shrink-0 rotate-45 fill-[#FF4EB8] text-[#FF4EB8]" />
                        <div className="flex min-w-0 items-center gap-1.5 text-[14px]">
                          <span className="truncate font-bold text-foreground">
                            {likedSongsTitle}
                          </span>
                          <span className="text-neutral-400">•</span>
                          <span className="truncate text-[13px] text-neutral-500 dark:text-neutral-400">
                            {t("playlist")}
                          </span>
                        </div>
                      </div>
                    )
                  ) : (
                    libraryQuery && (
                      <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
                        <p className="w-full wrap-break-word text-[15.5px] font-bold text-foreground">
                          {t("notFoundTitle", { query: libraryQuery })}
                        </p>
                        <p className="mt-2.5 text-[13px] leading-relaxed text-neutral-500 dark:text-neutral-400">
                          {t("notFoundDescription")}
                        </p>
                      </div>
                    )
                  ))}
              </div>
            </OverlayScrollArea>
          </section>
        </div>
      </aside>
    </>
  );
}
