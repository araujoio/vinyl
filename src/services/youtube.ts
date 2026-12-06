import { cacheLife } from "next/cache";
import type { LyricLine, TrackLyrics, YouTubeVideoCandidate } from "@/types/music";

type YouTubeApiSearchResponse = {
  items?: Array<{
    id?: { videoId?: string };
    snippet?: {
      title?: string;
      channelTitle?: string;
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
      };
    };
  }>;
};

type LrcLibItem = {
  trackName?: string;
  artistName?: string;
  plainLyrics?: string | null;
  syncedLyrics?: string | null;
};

const HTML_ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
};

function decodeHtmlEntities(input: string): string {
  return input.replace(
    /&(?:amp|quot|#39|apos|lt|gt);/g,
    (entity) => HTML_ENTITIES[entity] ?? entity
  );
}

function stripFeaturing(title: string): string {
  return title
    .replace(/[([](?:feat|ft|with)\.?[^()[\]]*[)\]]/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function scoreCandidate(candidate: YouTubeVideoCandidate, title: string, artist: string): number {
  const lowerTitle = candidate.title.toLowerCase();
  const lowerChannel = candidate.channel.toLowerCase();
  const primaryArtist = artist.split(",")[0]?.trim().toLowerCase() ?? "";
  const cleanSong = stripFeaturing(title).toLowerCase();

  let score = 0;

  if (
    primaryArtist &&
    (lowerTitle.includes(primaryArtist) || lowerChannel.includes(primaryArtist))
  ) {
    score += 25;
  }
  if (cleanSong && lowerTitle.includes(cleanSong)) {
    score += 25;
  }
  if (
    lowerTitle.includes("official video") ||
    lowerTitle.includes("official music video") ||
    lowerTitle.includes("music video") ||
    lowerTitle.includes("clipe oficial") ||
    lowerTitle.includes("visualizer")
  ) {
    score += 20;
  } else if (
    lowerTitle.includes("official audio") ||
    lowerChannel.endsWith("- topic") ||
    lowerChannel.includes("vevo")
  ) {
    score += 15;
  }

  const unwantedKeywords = [
    "karaoke",
    "reaction",
    "tutorial",
    "8d audio",
    "nightcore",
    "ringtone",
    "instrumental",
    "cover",
  ];
  for (const word of unwantedKeywords) {
    if (lowerTitle.includes(word) && !cleanSong.includes(word)) {
      score -= 35;
    }
  }
  if (
    (lowerTitle.includes("slowed") || lowerTitle.includes("sped up")) &&
    !cleanSong.includes("slowed") &&
    !cleanSong.includes("sped")
  ) {
    score -= 20;
  }

  return score;
}

async function fetchOfficialYouTubeSearch(
  query: string,
  apiKey: string,
  musicCategoryOnly = true
): Promise<YouTubeVideoCandidate[]> {
  const categoryParam = musicCategoryOnly ? "&videoCategoryId=10" : "";
  const url =
    `https://www.googleapis.com/youtube/v3/search?part=snippet` +
    `&q=${encodeURIComponent(query)}` +
    `&type=video&videoEmbeddable=true&videoSyndicated=true${categoryParam}&maxResults=8` +
    `&key=${encodeURIComponent(apiKey)}`;

  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    throw new Error(`YouTube Data API HTTP ${response.status}`);
  }

  const data = (await response.json()) as YouTubeApiSearchResponse;
  return (data.items ?? [])
    .map((item): YouTubeVideoCandidate | null => {
      const videoId = item.id?.videoId;
      if (!videoId) return null;
      return {
        videoId,
        title: decodeHtmlEntities(item.snippet?.title ?? ""),
        channel: decodeHtmlEntities(item.snippet?.channelTitle ?? ""),
        thumbnailUrl:
          item.snippet?.thumbnails?.high?.url ??
          item.snippet?.thumbnails?.medium?.url ??
          `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      };
    })
    .filter((item): item is YouTubeVideoCandidate => item !== null);
}

async function searchWithOfficialApi(
  title: string,
  artist: string,
  apiKey: string
): Promise<YouTubeVideoCandidate[]> {
  const query = `${artist} - ${title} official video`;
  let candidates = await fetchOfficialYouTubeSearch(query, apiKey, true);

  if (candidates.length === 0) {
    candidates = await fetchOfficialYouTubeSearch(`${artist} ${title}`, apiKey, false);
  }

  return [...candidates]
    .sort((a, b) => scoreCandidate(b, title, artist) - scoreCandidate(a, title, artist))
    .slice(0, 6);
}

export async function searchYouTubeVideos(
  title: string,
  artist: string
): Promise<YouTubeVideoCandidate[]> {
  "use cache";

  const cleanTitle = title.trim();
  const cleanArtist = artist.trim();
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();

  if ((!cleanTitle && !cleanArtist) || !apiKey) {
    cacheLife("seconds");
    return [];
  }

  try {
    const officialResults = await searchWithOfficialApi(cleanTitle, cleanArtist, apiKey);
    if (officialResults.length > 0) {
      cacheLife("minutes");
      return officialResults;
    }
  } catch {
    // Return empty list with short TTL if API key is invalid or quota is exceeded
  }

  cacheLife("seconds");
  return [];
}

function parseSyncedLyrics(lrc: string): LyricLine[] {
  const lines: LyricLine[] = [];
  const regex = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/;

  for (const rawLine of lrc.split(/\r?\n/)) {
    const match = rawLine.trim().match(regex);
    if (!match) continue;
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    const fraction = match[3] ? Number(match[3].padEnd(3, "0")) / 1000 : 0;
    const text = match[4].trim();
    if (!text) continue;
    lines.push({
      time: minutes * 60 + seconds + fraction,
      text,
    });
  }

  return lines;
}

export async function fetchTrackLyrics(title: string, artist: string): Promise<TrackLyrics | null> {
  "use cache";
  cacheLife("minutes");

  const primaryArtist = artist.split(",")[0]?.trim() ?? artist.trim();
  const attempts = [
    `track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(primaryArtist)}`,
    `track_name=${encodeURIComponent(stripFeaturing(title))}&artist_name=${encodeURIComponent(primaryArtist)}`,
    `q=${encodeURIComponent(`${primaryArtist} ${stripFeaturing(title)}`)}`,
  ];

  for (const queryString of attempts) {
    try {
      const response = await fetch(`https://lrclib.net/api/search?${queryString}`, {
        signal: AbortSignal.timeout(3500),
      });
      if (!response.ok) continue;

      const items = (await response.json()) as LrcLibItem[];
      const withSynced = items.find((i) => i.syncedLyrics?.trim());
      if (withSynced?.syncedLyrics) {
        const parsed = parseSyncedLyrics(withSynced.syncedLyrics);
        if (parsed.length > 0) {
          return { synced: true, lines: parsed };
        }
      }

      const withPlain = items.find((i) => i.plainLyrics?.trim());
      if (withPlain?.plainLyrics) {
        const lines = withPlain.plainLyrics
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((text) => ({ time: -1, text }));
        if (lines.length > 0) {
          return { synced: false, lines };
        }
      }
    } catch {}
  }

  return null;
}

const WIKI_BASE_URLS = {
  pt: "https://pt.wikipedia.org",
  en: "https://en.wikipedia.org",
  es: "https://es.wikipedia.org",
  fr: "https://fr.wikipedia.org",
  de: "https://de.wikipedia.org",
  it: "https://it.wikipedia.org",
} as const;

type WikiLang = keyof typeof WIKI_BASE_URLS;

function isWikiLang(value: string): value is WikiLang {
  return Object.hasOwn(WIKI_BASE_URLS, value);
}

async function fetchWikipediaBio(artistName: string, locale: string): Promise<string | undefined> {
  const safeLocale: WikiLang = isWikiLang(locale) ? locale : "en";
  const languages: WikiLang[] = safeLocale === "en" ? ["en"] : [safeLocale, "en"];
  const headers = {
    "User-Agent": "VinylWebPlayer/1.0 (https://vinyl.app; contact@vinyl.app)",
  };

  for (const lang of languages) {
    const baseUrl = WIKI_BASE_URLS[lang];
    try {
      const searchUrl = `${baseUrl}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
        artistName
      )}&format=json&utf8=1&srlimit=1`;
      const searchRes = await fetch(searchUrl, {
        headers,
        signal: AbortSignal.timeout(2500),
      });
      if (!searchRes.ok) continue;
      const searchJson = await searchRes.json();
      const pageTitle = searchJson.query?.search?.[0]?.title;
      if (!pageTitle) continue;

      const summaryRes = await fetch(
        `${baseUrl}/api/rest_v1/page/summary/${encodeURIComponent(pageTitle)}`,
        { headers, signal: AbortSignal.timeout(2500) }
      );
      if (!summaryRes.ok) continue;
      const summaryJson = await summaryRes.json();
      if (summaryJson.extract && summaryJson.type !== "disambiguation") {
        return summaryJson.extract as string;
      }
    } catch {}
  }

  return undefined;
}

export async function fetchArtistSummary(
  artistName: string,
  locale = "pt"
): Promise<import("@/types/music").ArtistSummary | null> {
  "use cache";
  cacheLife("minutes");

  const primaryArtist = artistName.split(",")[0]?.trim() ?? artistName.trim();
  if (!primaryArtist) return null;

  try {
    const [deezerJson, bio] = await Promise.all([
      fetch(`https://api.deezer.com/search/artist?q=${encodeURIComponent(primaryArtist)}&limit=1`, {
        signal: AbortSignal.timeout(3500),
      }).then((res) => (res.ok ? res.json() : null)),
      fetchWikipediaBio(primaryArtist, locale),
    ]);

    const artist = deezerJson?.data?.[0];
    if (!artist) return null;

    return {
      id: String(artist.id),
      name: artist.name,
      avatarUrl: artist.picture_xl || artist.picture_big || artist.picture_medium || "",
      nbFan: artist.nb_fan,
      bio,
    };
  } catch {
    return null;
  }
}
