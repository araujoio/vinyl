"use client";

import { ArrowDown, ArrowUp, CheckCircle2, CirclePlus, Play, Search, X } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { ExplicitBadge } from "@/components/ui/explicit-badge";
import { useAuth } from "@/context/auth-context";
import { usePlayer } from "@/context/player-context";
import { useRouter } from "@/i18n/navigation";
import type { ArtistItem, SearchResults, TrackItem } from "@/types/music";

type SearchOption =
  | { kind: "suggestion"; value: string }
  | { kind: "artist"; artist: ArtistItem }
  | { kind: "track"; track: TrackItem };

const DEBOUNCE_MS = 250;
const MAX_TRACKS = 10;

function buildOptions(query: string, results: SearchResults | null) {
  if (!query.trim()) return [];

  // Top result: Prioritize popular superstar artist or top matching entity
  let topOption: SearchOption[] = [];
  if (results?.topResult?.kind === "artist") {
    topOption = [{ kind: "artist", artist: results.topResult.artist }];
  } else if (results?.topResult?.kind === "track") {
    topOption = [{ kind: "track", track: results.topResult.track }];
  } else if (results?.artists && results.artists.length > 0) {
    topOption = [{ kind: "artist", artist: results.artists[0] }];
  }

  // Next top matching artists (if any)
  const topArtistId =
    results?.topResult?.kind === "artist"
      ? results.topResult.artist.id
      : (results?.artists?.[0]?.id ?? null);

  const secondaryArtists: SearchOption[] = (results?.artists ?? [])
    .filter((artist) => artist.id !== topArtistId)
    .slice(0, 2)
    .map((artist) => ({ kind: "artist", artist }));

  const topTrackId = results?.topResult?.kind === "track" ? results.topResult.track.id : null;

  const tracks: SearchOption[] = (results?.tracks ?? [])
    .filter((track) => track.id !== topTrackId)
    .slice(0, MAX_TRACKS)
    .map((track) => ({ kind: "track", track }));

  // Literal query search option
  const querySuggestion: SearchOption[] = [{ kind: "suggestion", value: query.trim() }];

  return [...topOption, ...secondaryArtists, ...tracks, ...querySuggestion];
}

function getOptionKey(option: SearchOption) {
  if (option.kind === "suggestion") return `suggestion-${option.value}`;
  if (option.kind === "artist") return `artist-${option.artist.id}`;
  return `track-${option.track.id}`;
}

function getOptionSearchTerm(option: SearchOption) {
  if (option.kind === "suggestion") return option.value;
  if (option.kind === "artist") return option.artist.name;
  return `${option.track.artist} ${option.track.title}`;
}

export function SearchPopover() {
  const t = useTranslations("Search");
  const tHeader = useTranslations("Header");
  const { playTrack } = usePlayer();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams?.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [prevInitialQuery, setPrevInitialQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  if (initialQuery !== prevInitialQuery) {
    setPrevInitialQuery(initialQuery);
    if (initialQuery) {
      setQuery(initialQuery);
    }
  }

  const options = buildOptions(query, results);
  const isDropdownVisible = isOpen && options.length > 0;

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(trimmedQuery)}`, {
        signal: controller.signal,
      })
        .then((response) => response.json())
        .then((data: SearchResults) => setResults(data))
        .catch(() => undefined);
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${activeIndex}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const goToSearch = (term: string) => {
    const trimmedTerm = term.trim();
    if (!trimmedTerm) return;

    setQuery(trimmedTerm);
    setIsOpen(false);
    setActiveIndex(-1);
    inputRef.current?.blur();
    router.push(`/search?q=${encodeURIComponent(trimmedTerm)}`);
  };

  const handleSelectOption = (option: SearchOption) => {
    if (option.kind === "track") {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      playTrack(option.track, {
        queue: results?.tracks,
        contextTitle: query.trim(),
      });
      return;
    }

    if (option.kind === "artist") {
      setIsOpen(false);
      setActiveIndex(-1);
      inputRef.current?.blur();
      router.push(`/artist/${option.artist.id}`);
      return;
    }

    goToSearch(getOptionSearchTerm(option));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setIsOpen(true);
        setActiveIndex((index) => Math.min(index + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActiveIndex((index) => Math.max(index - 1, -1));
        break;
      case "Enter": {
        const activeOption = options[activeIndex];
        if (activeOption) {
          handleSelectOption(activeOption);
        } else {
          goToSearch(query);
        }
        break;
      }
      case "Escape":
        setIsOpen(false);
        setActiveIndex(-1);
        break;
    }
  };

  const clearSearch = () => {
    setQuery("");
    setResults(null);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1 max-w-110">
      <div className="flex h-10 w-full items-center rounded-full bg-neutral-100 px-3 ring-foreground/70 transition-shadow focus-within:ring-2 sm:h-11 sm:w-80 sm:px-4 lg:w-110 dark:bg-[#242424]">
        <Search
          className="mr-3 h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400"
          strokeWidth={2}
        />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isDropdownVisible}
          aria-controls="search-options"
          aria-autocomplete="list"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={tHeader("searchPlaceholder")}
          className="w-full bg-transparent text-[13.5px] font-medium text-foreground outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
        />
        {query && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label={tHeader("clearSearch")}
            className="ml-2 text-neutral-400 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isDropdownVisible && (
        <div className="fixed inset-x-4 top-17 z-50 overflow-hidden rounded-md border border-black/8 bg-white shadow-2xl sm:absolute sm:inset-x-auto sm:top-13 sm:left-0 sm:w-full dark:border-white/8 dark:bg-[#242424]">
          <div className="hidden items-center justify-between border-b border-black/6 px-4 pt-3 pb-2 text-[11.5px] text-neutral-500 sm:flex dark:border-white/8 dark:text-neutral-400">
            <div className="flex items-center gap-1.5">
              <kbd className="flex h-5 w-5 items-center justify-center rounded border border-neutral-300 dark:border-white/20">
                <ArrowUp className="h-3 w-3" />
              </kbd>
              <kbd className="flex h-5 w-5 items-center justify-center rounded border border-neutral-300 dark:border-white/20">
                <ArrowDown className="h-3 w-3" />
              </kbd>
              <span className="ml-1 font-medium">{t("navigate")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <kbd className="rounded border border-neutral-300 px-1.5 py-0.5 text-[10.5px] font-medium leading-4 dark:border-white/20">
                Enter
              </kbd>
              <span className="font-medium">{t("search")}</span>
            </div>
          </div>

          <div
            id="search-options"
            ref={listRef}
            role="listbox"
            className="max-h-[65vh] overflow-y-auto px-2 py-1.5"
          >
            {options.map((option, index) => (
              <div
                key={getOptionKey(option)}
                data-index={index}
                role="option"
                tabIndex={-1}
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => handleSelectOption(option)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSelectOption(option);
                  }
                }}
                className={`group flex cursor-pointer items-center gap-3 rounded-md px-2.5 py-2 ${
                  index === activeIndex
                    ? "bg-neutral-100 dark:bg-white/10"
                    : "hover:bg-neutral-50 dark:hover:bg-white/5"
                }`}
              >
                {option.kind === "suggestion" && (
                  <SuggestionOption value={option.value} query={query} />
                )}
                {option.kind === "artist" && <ArtistOption artist={option.artist} />}
                {option.kind === "track" && <TrackOption track={option.track} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SuggestionOption({ value, query }: { value: string; query: string }) {
  const typedQuery = query.trim().toLowerCase();
  const completion = value.slice(typedQuery.length);

  return (
    <>
      <span className="flex h-11 w-11 shrink-0 items-center justify-center">
        <Search className="h-5 w-5 text-neutral-500 dark:text-neutral-400" />
      </span>
      <span className="truncate text-[14.5px]">
        <span className="font-bold text-foreground">{typedQuery}</span>
        <span className="text-neutral-500 dark:text-neutral-400">{completion}</span>
      </span>
    </>
  );
}

function ArtistOption({ artist }: { artist: ArtistItem }) {
  const t = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <>
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
        {artist.avatarUrl && (
          <Image
            src={artist.avatarUrl}
            alt={artist.name}
            fill
            sizes="48px"
            className="object-cover"
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <p className="truncate text-[14.5px] font-semibold text-foreground">{artist.name}</p>
          <svg
            className="h-3.5 w-3.5 shrink-0 fill-[#FF4EB8] text-[#11001F]"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
          </svg>
        </div>
        <p className="text-[13px] text-neutral-500 dark:text-neutral-400">{t("artist")}</p>
      </div>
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
        className={`rounded-full border px-4 py-1.5 text-[13px] font-bold transition-all hover:scale-105 ${
          isFollowing
            ? "border-[#FF4EB8] text-[#FF4EB8]"
            : "border-neutral-400 text-foreground hover:border-foreground"
        }`}
      >
        {isFollowing ? t("following") : t("follow")}
      </button>
    </>
  );
}

function TrackOption({ track }: { track: TrackItem }) {
  const t = useTranslations("Search");
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const { isTrackSaved, toggleSaveTrack } = usePlayer();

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
    <>
      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800">
        {track.coverUrl && (
          <Image
            src={track.coverUrl}
            alt={track.album}
            fill
            sizes="48px"
            className="object-cover"
          />
        )}
        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Play className="ml-0.5 h-4 w-4 fill-current" />
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14.5px] font-semibold text-foreground">{track.title}</p>
        <div className="flex items-center gap-1.5 text-[13px] text-neutral-500 dark:text-neutral-400">
          {track.isExplicit && <ExplicitBadge label={t("explicit")} />}
          <span className="truncate">
            {t("song")} • {track.artist}
          </span>
        </div>
      </div>
      <button
        type="button"
        onClick={handleToggleSave}
        aria-label={isSaved ? t("addedToLibrary") : t("addToPlaylist")}
        className="text-neutral-400 transition-colors hover:text-[#FF4EB8]"
      >
        {isSaved ? (
          <CheckCircle2 className="h-5 w-5 text-[#FF4EB8]" />
        ) : (
          <CirclePlus className="h-5 w-5" />
        )}
      </button>
    </>
  );
}
