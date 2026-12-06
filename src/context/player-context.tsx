"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  TrackItem,
  TrackLyrics,
  TrackMediaPayload,
  YouTubeVideoCandidate,
} from "@/types/music";

type YTPlayerStateCode = -1 | 0 | 1 | 2 | 3 | 5;

interface YTPlayerInstance {
  loadVideoById: (videoId: string, startSeconds?: number) => void;
  cueVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => YTPlayerStateCode;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      width?: string | number;
      height?: string | number;
      videoId?: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: YTPlayerStateCode; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;
let silentAudioUrl: string | null = null;

function getSilentAudioUrl(): string {
  if (silentAudioUrl) return silentAudioUrl;
  // Generate a 10-second 8000Hz 8-bit mono silent WAV so Chromium grants MediaSession ownership to the top-level Vinyl frame
  const sampleRate = 8000;
  const numSamples = sampleRate * 10;
  const buffer = new ArrayBuffer(44 + numSamples);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + numSamples, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  writeString(36, "data");
  view.setUint32(40, numSamples, true);
  // 0x80 (128) is silence in unsigned 8-bit PCM
  new Uint8Array(buffer, 44).fill(128);

  const blob = new Blob([buffer], { type: "audio/wav" });
  silentAudioUrl = URL.createObjectURL(blob);
  return silentAudioUrl;
}

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.();
      if (window.YT) {
        resolve(window.YT);
      }
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

export type RepeatMode = "off" | "all" | "one";
export type PanelMode = "sidebar" | "mini";

export type PlayCollectionInput = {
  kind: "album" | "track" | "artist" | "playlist" | "mix";
  id: string;
  title: string;
  artist?: string;
  coverUrl?: string;
};

type PlayerContextValue = {
  currentTrack: TrackItem | null;
  contextTitle: string;
  queue: TrackItem[];
  currentIndex: number;
  isPlaying: boolean;
  isLoadingVideo: boolean;
  videoError: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  panelMode: PanelMode;
  videos: YouTubeVideoCandidate[];
  activeVideoId: string | null;
  lyrics: TrackLyrics | null;
  artistSummary: import("@/types/music").ArtistSummary | null;
  playTrack: (track: TrackItem, options?: { queue?: TrackItem[]; contextTitle?: string }) => void;
  playCollection: (input: PlayCollectionInput) => void;
  togglePlay: () => void;
  nextTrack: () => void;
  prevTrack: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setPanelMode: (mode: PanelMode) => void;
  toggleSidebarPanel: () => void;
  selectVideo: (videoId: string) => void;
  stopPlayback: () => void;
  isTrackSaved: (trackId: string) => boolean;
  toggleSaveTrack: (trackId: string) => void;
  scrollToLyrics: () => void;
  requestVideoFullscreen: () => void;
  registerVideoHost: (element: HTMLDivElement | null) => void;
  registerVideoFrame: (element: HTMLDivElement | null) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [contextTitle, setContextTitle] = useState<string>("");
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoadingVideo, setIsLoadingVideo] = useState(false);
  const [videoError, setVideoError] = useState(false);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [volume, setVolumeState] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>("off");
  const [panelMode, setPanelMode] = useState<PanelMode>("sidebar");

  const [videos, setVideos] = useState<YouTubeVideoCandidate[]>([]);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [lyrics, setLyrics] = useState<TrackLyrics | null>(null);
  const [artistSummary, setArtistSummary] = useState<import("@/types/music").ArtistSummary | null>(
    null
  );
  const [savedTrackIds, setSavedTrackIds] = useState<Set<string>>(() => new Set());

  const videoHostRef = useRef<HTMLDivElement | null>(null);
  const videoFrameRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const pendingVideoIdRef = useRef<string | null>(null);
  const failedVideoIdsRef = useRef<Set<string>>(new Set());
  const requestIdRef = useRef(0);

  const volumeRef = useRef(volume);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    volumeRef.current = volume;
    isMutedRef.current = isMuted;
  }, [volume, isMuted]);

  const registerVideoHost = useCallback((element: HTMLDivElement | null) => {
    if (!element && playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // Ignore cleanup errors during HMR
      }
      playerRef.current = null;
      playerReadyRef.current = false;
    }
    videoHostRef.current = element;
  }, []);

  const registerVideoFrame = useCallback((element: HTMLDivElement | null) => {
    videoFrameRef.current = element;
  }, []);

  const handleTrackEndedRef = useRef<() => void>(() => {});
  const handlePlayerErrorRef = useRef<() => void>(() => {});

  const loadIntoPlayer = useCallback(async (videoId: string) => {
    pendingVideoIdRef.current = videoId;
    setVideoError(false);
    setIsLoadingVideo(true);

    try {
      const YT = await loadYouTubeIframeApi();
      if (pendingVideoIdRef.current !== videoId) return;

      if (playerRef.current && playerReadyRef.current) {
        playerRef.current.loadVideoById(videoId);
        return;
      }

      if (!playerRef.current && videoHostRef.current) {
        videoHostRef.current.innerHTML = "";
        const mountTarget = document.createElement("div");
        mountTarget.style.width = "100%";
        mountTarget.style.height = "100%";
        videoHostRef.current.appendChild(mountTarget);

        playerRef.current = new YT.Player(mountTarget, {
          width: "100%",
          height: "100%",
          videoId,
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            disablekb: 1,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              playerReadyRef.current = true;
              event.target.setVolume(volumeRef.current);
              if (isMutedRef.current) {
                event.target.mute();
              } else {
                event.target.unMute();
              }
              const latestId = pendingVideoIdRef.current;
              if (latestId && latestId !== videoId) {
                event.target.loadVideoById(latestId);
              } else {
                event.target.playVideo();
              }
            },
            onStateChange: (event) => {
              const state = event.data;
              if (state === 1) {
                setIsPlaying(true);
                setIsLoadingVideo(false);
                setVideoError(false);
                const ytDuration = event.target.getDuration();
                if (ytDuration > 0) {
                  setDuration(ytDuration);
                }
              } else if (state === 2) {
                setIsPlaying(false);
                setIsLoadingVideo(false);
              } else if (state === 3) {
                setIsLoadingVideo(true);
              } else if (state === 0) {
                handleTrackEndedRef.current();
              }
            },
            onError: () => {
              handlePlayerErrorRef.current();
            },
          },
        });
      }
    } catch {
      setIsLoadingVideo(false);
      setVideoError(true);
    }
  }, []);

  const startTrackResolution = useCallback(
    async (track: TrackItem) => {
      const reqId = ++requestIdRef.current;
      failedVideoIdsRef.current = new Set();
      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.duration || 0);
      setVideos([]);
      setActiveVideoId(null);
      setLyrics(null);
      setArtistSummary(null);
      setVideoError(false);
      setIsLoadingVideo(true);

      try {
        const currentLocale =
          typeof document !== "undefined" ? document.documentElement.lang || "pt" : "pt";
        const response = await fetch(
          `/api/youtube?title=${encodeURIComponent(track.title)}&artist=${encodeURIComponent(track.artist)}&locale=${encodeURIComponent(currentLocale)}`
        );
        if (reqId !== requestIdRef.current) return;

        if (!response.ok) {
          throw new Error("YouTube lookup failed");
        }

        const payload = (await response.json()) as TrackMediaPayload;
        if (reqId !== requestIdRef.current) return;

        setVideos(payload.videos);
        setLyrics(payload.lyrics);
        setArtistSummary(payload.artistSummary ?? null);

        const primaryVideo = payload.videos[0];
        if (!primaryVideo) {
          setIsLoadingVideo(false);
          setIsPlaying(false);
          setVideoError(true);
          return;
        }

        setActiveVideoId(primaryVideo.videoId);
        void loadIntoPlayer(primaryVideo.videoId);
      } catch {
        if (reqId !== requestIdRef.current) return;
        setIsLoadingVideo(false);
        setIsPlaying(false);
        setVideoError(true);
      }
    },
    [loadIntoPlayer]
  );

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player || !playerReadyRef.current || !currentTrack) return;
    if (isPlaying) {
      player.pauseVideo();
    } else {
      player.playVideo();
    }
  }, [currentTrack, isPlaying]);

  const goToQueueIndex = useCallback(
    (nextIdx: number, list: TrackItem[]) => {
      const target = list[nextIdx];
      if (!target) return;
      setCurrentIndex(nextIdx);
      void startTrackResolution(target);
    },
    [startTrackResolution]
  );

  const nextTrack = useCallback(() => {
    if (queue.length === 0) return;

    if (isShuffle && queue.length > 1) {
      let randomIdx = currentIndex;
      while (randomIdx === currentIndex) {
        randomIdx = Math.floor(Math.random() * queue.length);
      }
      goToQueueIndex(randomIdx, queue);
      return;
    }

    const nextIdx = currentIndex + 1;
    if (nextIdx < queue.length) {
      goToQueueIndex(nextIdx, queue);
    } else if (repeatMode === "all") {
      goToQueueIndex(0, queue);
    } else {
      setIsPlaying(false);
    }
  }, [currentIndex, goToQueueIndex, isShuffle, queue, repeatMode]);

  const prevTrack = useCallback(() => {
    if (queue.length === 0) return;
    if (currentTime > 3 && playerRef.current && playerReadyRef.current) {
      playerRef.current.seekTo(0, true);
      setCurrentTime(0);
      return;
    }

    const prevIdx = currentIndex - 1;
    if (prevIdx >= 0) {
      goToQueueIndex(prevIdx, queue);
    } else if (repeatMode === "all") {
      goToQueueIndex(queue.length - 1, queue);
    } else if (playerRef.current && playerReadyRef.current) {
      playerRef.current.seekTo(0, true);
      setCurrentTime(0);
    }
  }, [currentIndex, currentTime, goToQueueIndex, queue, repeatMode]);

  useEffect(() => {
    handleTrackEndedRef.current = () => {
      if (repeatMode === "one" && playerRef.current && playerReadyRef.current) {
        playerRef.current.seekTo(0, true);
        playerRef.current.playVideo();
        return;
      }
      nextTrack();
    };

    handlePlayerErrorRef.current = () => {
      if (activeVideoId) {
        failedVideoIdsRef.current.add(activeVideoId);
      }
      const fallback = videos.find((v) => !failedVideoIdsRef.current.has(v.videoId));
      if (fallback) {
        setActiveVideoId(fallback.videoId);
        void loadIntoPlayer(fallback.videoId);
      } else {
        setIsLoadingVideo(false);
        setIsPlaying(false);
        setVideoError(true);
      }
    };
  }, [activeVideoId, loadIntoPlayer, nextTrack, repeatMode, videos]);

  const enrichSingleTrackQueue = useCallback(async (seedTrack: TrackItem) => {
    try {
      const response = await fetch(
        `/api/playback/queue?kind=track&title=${encodeURIComponent(seedTrack.title)}&artist=${encodeURIComponent(seedTrack.artist)}`
      );
      if (!response.ok) return;
      const data = (await response.json()) as { tracks?: TrackItem[] };
      const extra = (data.tracks ?? []).filter((t) => t.id !== seedTrack.id);
      if (extra.length === 0) return;

      setQueue((prev) => {
        if (prev.length !== 1 || prev[0]?.id !== seedTrack.id) return prev;
        return [seedTrack, ...extra];
      });
    } catch {
      // Ignore background queue enrichment errors
    }
  }, []);

  const playTrack = useCallback(
    (track: TrackItem, options?: { queue?: TrackItem[]; contextTitle?: string }) => {
      setPanelMode("sidebar");

      if (currentTrack?.id === track.id && activeVideoId) {
        if (!isPlaying && playerRef.current && playerReadyRef.current) {
          playerRef.current.playVideo();
        } else if (isPlaying && playerRef.current && playerReadyRef.current) {
          playerRef.current.pauseVideo();
        }
        return;
      }

      const providedQueue = options?.queue?.length ? options.queue : [track];
      const idx = Math.max(
        0,
        providedQueue.findIndex((item) => item.id === track.id)
      );

      setQueue(providedQueue);
      setCurrentIndex(idx);
      setContextTitle(options?.contextTitle || track.album || track.artist);
      void startTrackResolution(track);

      if (providedQueue.length === 1) {
        void enrichSingleTrackQueue(track);
      }
    },
    [activeVideoId, currentTrack?.id, enrichSingleTrackQueue, isPlaying, startTrackResolution]
  );

  const playCollection = useCallback(
    (input: PlayCollectionInput) => {
      setPanelMode("sidebar");
      setContextTitle(input.title);

      if (input.kind === "track") {
        const directTrack: TrackItem = {
          id: input.id,
          title: input.title,
          artist: input.artist ?? "",
          album: input.title,
          coverUrl: input.coverUrl ?? "",
          isExplicit: false,
          duration: 0,
        };
        playTrack(directTrack, { contextTitle: input.title });
        return;
      }

      const collectionReqId = ++requestIdRef.current;
      setIsLoadingVideo(true);
      setVideoError(false);
      if (!currentTrack) {
        setCurrentTrack({
          id: input.id,
          title: input.title,
          artist: input.artist ?? "",
          album: input.title,
          coverUrl: input.coverUrl ?? "",
          isExplicit: false,
          duration: 0,
        });
      }

      const params = new URLSearchParams({
        kind: input.kind,
        id: input.id,
        title: input.title,
        artist: input.artist ?? "",
        coverUrl: input.coverUrl ?? "",
      });

      fetch(`/api/playback/queue?${params.toString()}`)
        .then((res) => res.json())
        .then((data: { tracks?: TrackItem[] }) => {
          if (collectionReqId !== requestIdRef.current) return;
          const tracks = data.tracks ?? [];
          if (tracks.length === 0) {
            const fallbackTrack: TrackItem = {
              id: input.id,
              title: input.title,
              artist: input.artist ?? "",
              album: input.title,
              coverUrl: input.coverUrl ?? "",
              isExplicit: false,
              duration: 0,
            };
            setQueue([fallbackTrack]);
            setCurrentIndex(0);
            void startTrackResolution(fallbackTrack);
            return;
          }

          setQueue(tracks);
          setCurrentIndex(0);
          void startTrackResolution(tracks[0]);
        })
        .catch(() => {
          if (collectionReqId !== requestIdRef.current) return;
          setIsLoadingVideo(false);
          setVideoError(true);
        });
    },
    [currentTrack, playTrack, startTrackResolution]
  );

  const seekTo = useCallback((seconds: number) => {
    setCurrentTime(seconds);
    if (playerRef.current && playerReadyRef.current) {
      playerRef.current.seekTo(seconds, true);
    }
  }, []);

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)));
    setVolumeState(clamped);
    if (clamped > 0) {
      setIsMuted(false);
    }
    if (playerRef.current && playerReadyRef.current) {
      playerRef.current.setVolume(clamped);
      if (clamped === 0) {
        playerRef.current.mute();
        setIsMuted(true);
      } else {
        playerRef.current.unMute();
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      if (playerRef.current && playerReadyRef.current) {
        if (nextMuted) {
          playerRef.current.mute();
        } else {
          playerRef.current.unMute();
          if (volumeRef.current === 0) {
            setVolumeState(60);
            playerRef.current.setVolume(60);
          }
        }
      }
      return nextMuted;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setIsShuffle((prev) => !prev);
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      if (prev === "off") return "all";
      if (prev === "all") return "one";
      return "off";
    });
  }, []);

  const toggleSidebarPanel = useCallback(() => {
    if (!currentTrack) return;
    setPanelMode((prev) => (prev === "sidebar" ? "mini" : "sidebar"));
  }, [currentTrack]);

  const selectVideo = useCallback(
    (videoId: string) => {
      if (videoId === activeVideoId && playerRef.current && playerReadyRef.current) {
        playerRef.current.playVideo();
        return;
      }
      setActiveVideoId(videoId);
      void loadIntoPlayer(videoId);
    },
    [activeVideoId, loadIntoPlayer]
  );

  const stopPlayback = useCallback(() => {
    requestIdRef.current += 1;
    if (playerRef.current && playerReadyRef.current) {
      playerRef.current.stopVideo();
    }
    setIsPlaying(false);
    setIsLoadingVideo(false);
    setCurrentTrack(null);
    setActiveVideoId(null);
    setVideos([]);
    setLyrics(null);
    setArtistSummary(null);
  }, []);

  const isTrackSaved = useCallback(
    (trackId: string) => savedTrackIds.has(trackId),
    [savedTrackIds]
  );

  const toggleSaveTrack = useCallback((trackId: string) => {
    setSavedTrackIds((prev) => {
      const next = new Set(prev);
      if (next.has(trackId)) {
        next.delete(trackId);
      } else {
        next.add(trackId);
      }
      return next;
    });
  }, []);

  const scrollToLyrics = useCallback(() => {
    if (!currentTrack) return;
    setPanelMode("sidebar");
    requestAnimationFrame(() => {
      setTimeout(() => {
        document
          .getElementById("vinyl-lyrics-card")
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    });
  }, [currentTrack]);

  const requestVideoFullscreen = useCallback(() => {
    const el = videoFrameRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void el.requestFullscreen?.();
    }
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || !playerReadyRef.current) return;
      const t = player.getCurrentTime();
      const d = player.getDuration();
      if (typeof t === "number" && !Number.isNaN(t)) {
        setCurrentTime(t);
      }
      if (typeof d === "number" && d > 0 && !Number.isNaN(d)) {
        setDuration(d);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [isPlaying]);

  // Synchronize current track metadata, artwork, playback state, and hardware media keys with Web Media Session API
  const silentAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const audio = new Audio(getSilentAudioUrl());
    audio.loop = true;
    audio.volume = 0.001;
    silentAudioRef.current = audio;
    return () => {
      audio.pause();
      silentAudioRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("mediaSession" in navigator)) return;

    const silentAudio = silentAudioRef.current;

    if (!currentTrack) {
      silentAudio?.pause();
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.playbackState = "none";
      return;
    }

    if (isPlaying) {
      void silentAudio?.play().catch(() => undefined);
    } else {
      silentAudio?.pause();
    }

    const applyMetadata = () => {
      const artwork = currentTrack.coverUrl
        ? [
            { src: currentTrack.coverUrl, sizes: "96x96", type: "image/jpeg" },
            { src: currentTrack.coverUrl, sizes: "256x256", type: "image/jpeg" },
            { src: currentTrack.coverUrl, sizes: "512x512", type: "image/jpeg" },
          ]
        : [];

      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.album || contextTitle || "Vinyl",
        artwork,
      });

      navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
    };

    applyMetadata();
    // Re-assert metadata shortly after YouTube iframe state changes so Vinyl overrides the iframe's session
    const timer = window.setTimeout(applyMetadata, 350);
    return () => window.clearTimeout(timer);
  }, [currentTrack, contextTitle, isPlaying]);

  // Update browser tab title when playing a track
  useEffect(() => {
    if (typeof document === "undefined" || !currentTrack) return;
    const previousTitle = document.title;
    if (isPlaying) {
      document.title = `${currentTrack.title} • ${currentTrack.artist} | Vinyl`;
    }
    return () => {
      if (!currentTrack) {
        document.title = previousTitle;
      }
    };
  }, [currentTrack, isPlaying]);

  // Keep Media Session position state and action handlers in sync
  useEffect(() => {
    if (typeof window === "undefined" || !("mediaSession" in navigator)) return;

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null
    ) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported actions in older browsers
      }
    };

    safeSetHandler("play", () => {
      if (!isPlaying) togglePlay();
    });
    safeSetHandler("pause", () => {
      if (isPlaying) togglePlay();
    });
    safeSetHandler("previoustrack", () => {
      prevTrack();
    });
    safeSetHandler("nexttrack", () => {
      nextTrack();
    });
    safeSetHandler("seekto", (details) => {
      if (typeof details.seekTime === "number") {
        seekTo(details.seekTime);
      }
    });

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("previoustrack", null);
      safeSetHandler("nexttrack", null);
      safeSetHandler("seekto", null);
    };
  }, [isPlaying, togglePlay, prevTrack, nextTrack, seekTo]);

  useEffect(() => {
    if (typeof window === "undefined" || !("mediaSession" in navigator) || !currentTrack) return;
    if (duration > 0 && Number.isFinite(duration) && Number.isFinite(currentTime)) {
      try {
        navigator.mediaSession.setPositionState({
          duration: Math.max(duration, currentTime),
          playbackRate: 1,
          position: Math.max(0, Math.min(currentTime, duration)),
        });
      } catch {
        // Ignore transient position state errors
      }
    }
  }, [currentTrack, currentTime, duration]);

  useEffect(() => {
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
      playerReadyRef.current = false;
    };
  }, []);

  const value = useMemo<PlayerContextValue>(
    () => ({
      currentTrack,
      contextTitle,
      queue,
      currentIndex,
      isPlaying,
      isLoadingVideo,
      videoError,
      currentTime,
      duration,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      panelMode,
      videos,
      activeVideoId,
      lyrics,
      artistSummary,
      playTrack,
      playCollection,
      togglePlay,
      nextTrack,
      prevTrack,
      seekTo,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      setPanelMode,
      toggleSidebarPanel,
      selectVideo,
      stopPlayback,
      isTrackSaved,
      toggleSaveTrack,
      scrollToLyrics,
      requestVideoFullscreen,
      registerVideoHost,
      registerVideoFrame,
    }),
    [
      currentTrack,
      contextTitle,
      queue,
      currentIndex,
      isPlaying,
      isLoadingVideo,
      videoError,
      currentTime,
      duration,
      volume,
      isMuted,
      isShuffle,
      repeatMode,
      panelMode,
      videos,
      activeVideoId,
      lyrics,
      artistSummary,
      playTrack,
      playCollection,
      togglePlay,
      nextTrack,
      prevTrack,
      seekTo,
      setVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleSidebarPanel,
      selectVideo,
      stopPlayback,
      isTrackSaved,
      toggleSaveTrack,
      scrollToLyrics,
      requestVideoFullscreen,
      registerVideoHost,
      registerVideoFrame,
    ]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) {
    throw new Error("usePlayer must be used within a PlayerProvider");
  }
  return ctx;
}
