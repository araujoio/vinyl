import { cacheLife } from "next/cache";
import type {
  ArtistItem,
  HeroMixItem,
  HomeGenreKey,
  PlaylistItem,
  ReleaseItem,
  SearchResults,
  TrackItem,
} from "@/types/music";

const DEEZER_API_URL = "https://api.deezer.com";

type DeezerAlbum = {
  id: number;
  title: string;
  cover_big?: string;
  cover_xl?: string;
  artist?: {
    id?: number;
    name: string;
    picture_big?: string;
    picture_xl?: string;
  };
};

type DeezerArtist = {
  id: number;
  name: string;
  picture_big?: string;
  picture_xl?: string;
  nb_fan?: number;
  nb_album?: number;
  tracklist?: string;
};

type DeezerTrack = {
  id: number;
  title: string;
  duration: number;
  explicit_lyrics: boolean;
  rank?: number;
  artist: {
    id?: number;
    name: string;
    picture_big?: string;
    picture_xl?: string;
  };
  album: {
    id?: number;
    title: string;
    cover_medium?: string;
    cover_big?: string;
    cover_xl?: string;
  };
};

type DeezerPlaylist = {
  id: number;
  title: string;
  picture_medium?: string;
  picture_big?: string;
  picture_xl?: string;
  user?: { name: string };
};

function toHighResImage(url?: string): string {
  if (!url) return "";
  return url.replace(/\/(56x56|120x120|250x250|500x500)-/g, "/1000x1000-");
}

type DeezerListResponse<T> = {
  data?: T[];
  error?: { type?: string; message?: string; code?: number };
};

const DEEZER_GLOBAL_CHARTS_PLAYLIST_ID = "3155776842"; // Deezer Charts: Top Worldwide
const DEEZER_POP_HITS_PLAYLIST_ID = "1964085082"; // Deezer Pop Editor: Feel Good Pop
const DEEZER_POP_10S_PLAYLIST_ID = "8282573142"; // 10s Pop
const DEEZER_ROCK_MODERN_PLAYLIST_ID = "11335739484"; // Modern Rock Essentials
const DEEZER_ROCK_90S_PLAYLIST_ID = "1728093421"; // 90s Rock
const DEEZER_ELECTRONIC_HITS_PLAYLIST_ID = "1902101402"; // Electronic Hits
const DEEZER_ELECTRONIC_ESSENTIALS_PLAYLIST_ID = "3801761042"; // Electronic Essentials

async function fetchDeezerPlaylistTracks(playlistId: string, limit = 60): Promise<DeezerTrack[]> {
  "use cache";

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(
        `${DEEZER_API_URL}/playlist/${playlistId}/tracks?limit=${limit}`
      );
      if (!response.ok) {
        throw new Error(`Deezer HTTP ${response.status}`);
      }
      const json = (await response.json()) as DeezerListResponse<DeezerTrack>;
      if (json.error) {
        throw new Error(json.error.message || "Deezer API quota exceeded");
      }
      cacheLife("minutes");
      return json.data ?? [];
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }

  cacheLife("seconds");
  return [];
}

async function fetchDeezerSearch<T>(
  type: "album" | "artist" | "track" | "playlist",
  query: string,
  limit: number
): Promise<T[]> {
  const response = await fetch(
    `${DEEZER_API_URL}/search/${type}?q=${encodeURIComponent(query)}&limit=${limit}`
  );
  if (!response.ok) {
    throw new Error(`Deezer HTTP ${response.status}`);
  }
  const json = (await response.json()) as DeezerListResponse<T>;
  if (json.error) {
    throw new Error(json.error.message || "Deezer API quota exceeded");
  }
  return json.data ?? [];
}

// The retry loop (and its setTimeout backoff) lives inside the "use cache"
// scope so it never runs as uncached work during prerendering.
async function searchDeezerList<T>(
  type: "album" | "artist" | "track" | "playlist",
  query: string,
  limit: number
): Promise<T[]> {
  "use cache";

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const data = await fetchDeezerSearch<T>(type, query, limit);
      cacheLife("minutes");
      return data;
    } catch {
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }

  // All attempts failed: return empty array without long cache
  cacheLife("seconds");
  return [];
}

function toRelease(album: DeezerAlbum): ReleaseItem {
  return {
    id: String(album.id),
    title: album.title,
    artist: album.artist?.name ?? "",
    coverUrl: toHighResImage(album.cover_xl ?? album.cover_big ?? ""),
    kind: "album",
  };
}

function toArtist(artist: DeezerArtist): ArtistItem {
  return {
    id: String(artist.id),
    name: artist.name,
    avatarUrl: toHighResImage(artist.picture_xl ?? artist.picture_big ?? ""),
  };
}

function toTrack(track: DeezerTrack): TrackItem {
  return {
    id: String(track.id),
    title: track.title,
    artist: track.artist.name,
    album: track.album.title,
    coverUrl: toHighResImage(
      track.album.cover_xl ?? track.album.cover_big ?? track.album.cover_medium ?? ""
    ),
    isExplicit: track.explicit_lyrics,
    duration: track.duration,
  };
}

function toPlaylist(playlist: DeezerPlaylist): PlaylistItem {
  return {
    id: String(playlist.id),
    title: playlist.title,
    owner: playlist.user?.name ?? "",
    coverUrl: toHighResImage(
      playlist.picture_xl ?? playlist.picture_big ?? playlist.picture_medium ?? ""
    ),
  };
}

function buildHeroMixes(
  tracksPool: DeezerTrack[],
  excludedArtistKeys: Set<string>,
  excludedCovers: Set<string>
): HeroMixItem[] {
  const candidateArtists: Array<{
    artist: DeezerArtist;
    coverUrl: string;
  }> = [];
  const seenMixArtistKeys = new Set<string>();

  for (const track of tracksPool) {
    const artistId = track.artist?.id;
    const artistName = track.artist?.name?.trim();
    if (!artistId || !artistName) continue;

    const nameKey = artistName.toLowerCase();
    const idKey = String(artistId);
    if (
      excludedArtistKeys.has(nameKey) ||
      excludedArtistKeys.has(idKey) ||
      seenMixArtistKeys.has(nameKey) ||
      seenMixArtistKeys.has(idKey)
    ) {
      continue;
    }

    const artistAvatar = toHighResImage(track.artist.picture_xl ?? track.artist.picture_big ?? "");
    const trackCover = toHighResImage(
      track.album?.cover_xl ?? track.album?.cover_big ?? track.album?.cover_medium ?? ""
    );
    if (!artistAvatar && !trackCover) continue;
    if (trackCover && excludedCovers.has(trackCover)) continue;

    seenMixArtistKeys.add(nameKey);
    seenMixArtistKeys.add(idKey);
    candidateArtists.push({
      artist: {
        id: artistId,
        name: artistName,
        picture_big: track.artist.picture_big,
        picture_xl: track.artist.picture_xl,
      },
      coverUrl: trackCover,
    });
  }

  const mixes: HeroMixItem[] = [];
  for (const { artist, coverUrl } of candidateArtists) {
    if (mixes.length >= 12) break;
    const artistAvatar = artist.picture_xl ?? artist.picture_big ?? "";
    const bgImageUrl = artistAvatar || coverUrl;
    const thumbnailUrl = coverUrl || artistAvatar;
    if (!bgImageUrl || !thumbnailUrl) continue;

    const idx = mixes.length;
    const isMix = idx % 2 === 0;
    const pool = candidateArtists.filter((candidate) => candidate.artist.id !== artist.id);
    const startIdx = pool.length > 3 ? idx % (pool.length - 2) : 0;
    const otherArtists = pool
      .slice(startIdx, startIdx + 3)
      .map((candidate) => candidate.artist.name);

    mixes.push({
      id: `mix-${artist.id}`,
      artist: artist.name,
      type: isMix ? "mix" : "radio",
      topContextKey: isMix ? "madeForYou" : "similarTo",
      bottomCaptionKey: isMix ? "madeForYou" : "basedOnRecent",
      artistsList: otherArtists,
      hasMoreArtists: otherArtists.length >= 3,
      bgImageUrl,
      thumbnailUrl,
    });
  }
  return mixes;
}

function collectUniqueTracks(
  tracks: DeezerTrack[],
  seenTrackKeys: Set<string>,
  usedArtistKeys: Set<string>,
  usedCovers: Set<string>,
  maxCount: number
): ReleaseItem[] {
  const releases: ReleaseItem[] = [];
  for (const track of tracks) {
    if (releases.length >= maxCount) break;
    const trackId = track.id;
    const artistName = track.artist?.name?.trim() ?? "";
    const artistId = track.artist?.id;
    const coverUrl = toHighResImage(
      track.album?.cover_xl ?? track.album?.cover_big ?? track.album?.cover_medium ?? ""
    );
    if (!trackId || !coverUrl || !artistName) continue;

    const idKey = String(trackId);
    const artistNameKey = artistName.toLowerCase();
    const artistIdKey = artistId ? String(artistId) : artistNameKey;
    const titleArtistKey = `${track.title.trim().toLowerCase()}::${artistNameKey}`;

    if (
      seenTrackKeys.has(idKey) ||
      seenTrackKeys.has(titleArtistKey) ||
      usedArtistKeys.has(artistNameKey) ||
      usedArtistKeys.has(artistIdKey) ||
      usedCovers.has(coverUrl)
    ) {
      continue;
    }

    seenTrackKeys.add(idKey);
    seenTrackKeys.add(titleArtistKey);
    usedArtistKeys.add(artistNameKey);
    usedArtistKeys.add(artistIdKey);
    usedCovers.add(coverUrl);

    releases.push({
      id: idKey,
      title: track.title,
      artist: artistName,
      coverUrl,
      kind: "track",
    });
  }
  return releases;
}

function collectDistinctArtistsFromTracks(
  tracks: DeezerTrack[],
  excludedArtistKeys: Set<string>,
  maxCount: number
): DeezerArtist[] {
  const artists: DeezerArtist[] = [];
  for (const track of tracks) {
    if (artists.length >= maxCount) break;
    const artistId = track.artist?.id;
    const artistName = track.artist?.name?.trim();
    const avatar = track.artist?.picture_xl ?? track.artist?.picture_big ?? "";
    if (!artistId || !artistName || !avatar) continue;

    const idKey = String(artistId);
    const nameKey = artistName.toLowerCase();
    if (excludedArtistKeys.has(idKey) || excludedArtistKeys.has(nameKey)) continue;

    excludedArtistKeys.add(idKey);
    excludedArtistKeys.add(nameKey);
    artists.push({
      id: artistId,
      name: artistName,
      picture_big: track.artist.picture_big,
      picture_xl: track.artist.picture_xl,
    });
  }
  return artists;
}

export type HomeGenreData = {
  firstRow: ReleaseItem[];
  secondRow: ReleaseItem[];
  thirdRow: ReleaseItem[];
  artists: ArtistItem[];
  heroMixes: HeroMixItem[];
};

function buildCategoryFeed(
  primaryTracks: DeezerTrack[],
  secondaryTracks: DeezerTrack[]
): HomeGenreData {
  const combinedTracks = [...primaryTracks, ...secondaryTracks];
  const seenTrackKeys = new Set<string>();
  const usedArtistKeys = new Set<string>();
  const usedCovers = new Set<string>();

  const firstRow = collectUniqueTracks(primaryTracks, seenTrackKeys, usedArtistKeys, usedCovers, 9);
  const secondRow = collectUniqueTracks(
    combinedTracks,
    seenTrackKeys,
    usedArtistKeys,
    usedCovers,
    9
  );
  const thirdRow = collectUniqueTracks(
    secondaryTracks.length > 0 ? [...secondaryTracks, ...primaryTracks] : combinedTracks,
    seenTrackKeys,
    usedArtistKeys,
    usedCovers,
    9
  );

  // Popular Artists: strictly exclude all artists already featured in the track rows above
  const artists = collectDistinctArtistsFromTracks(combinedTracks, usedArtistKeys, 9).map(toArtist);

  // Hero Mixes: strictly exclude all artists and covers already used in tracks and Popular Artists
  const heroMixes = buildHeroMixes(combinedTracks, usedArtistKeys, usedCovers);

  return {
    firstRow,
    secondRow,
    thirdRow,
    artists,
    heroMixes,
  };
}

export async function getHomeMusicData() {
  "use cache";
  cacheLife("minutes");

  const [
    worldwideTracks,
    popHitsTracks,
    pop10sTracks,
    rockModernTracks,
    rock90sTracks,
    electronicHitsTracks,
    electronicEssentialsTracks,
  ] = await Promise.all([
    fetchDeezerPlaylistTracks(DEEZER_GLOBAL_CHARTS_PLAYLIST_ID, 100),
    fetchDeezerPlaylistTracks(DEEZER_POP_HITS_PLAYLIST_ID, 60),
    fetchDeezerPlaylistTracks(DEEZER_POP_10S_PLAYLIST_ID, 80),
    fetchDeezerPlaylistTracks(DEEZER_ROCK_MODERN_PLAYLIST_ID, 80),
    fetchDeezerPlaylistTracks(DEEZER_ROCK_90S_PLAYLIST_ID, 50),
    fetchDeezerPlaylistTracks(DEEZER_ELECTRONIC_HITS_PLAYLIST_ID, 80),
    fetchDeezerPlaylistTracks(DEEZER_ELECTRONIC_ESSENTIALS_PLAYLIST_ID, 50),
  ]);

  // Fall back to international Pop playlists (never regional /chart, which geo-locates to Brazil)
  const allFeed = buildCategoryFeed(
    worldwideTracks.length > 0 ? worldwideTracks : popHitsTracks,
    worldwideTracks.length > 0 ? popHitsTracks : pop10sTracks
  );

  const genres: Record<HomeGenreKey, HomeGenreData> = {
    pop: buildCategoryFeed(popHitsTracks, pop10sTracks),
    rock: buildCategoryFeed(rockModernTracks, rock90sTracks),
    electronic: buildCategoryFeed(electronicHitsTracks, electronicEssentialsTracks),
  };

  return {
    topRowReleases: allFeed.firstRow,
    secondRowReleases: allFeed.secondRow,
    thirdRowReleases: allFeed.thirdRow,
    popularArtists: allFeed.artists,
    firstRowHeroMixes: allFeed.heroMixes,
    genres,
  };
}

export type SearchOptions = {
  limit?: number;
  trackLimit?: number;
  artistLimit?: number;
  albumLimit?: number;
  playlistLimit?: number;
};

async function getArtistTopTracks(artistId: number, limit: number): Promise<DeezerTrack[]> {
  try {
    const response = await fetch(`${DEEZER_API_URL}/artist/${artistId}/top?limit=${limit}`);
    if (!response.ok) return [];
    const json = (await response.json()) as DeezerListResponse<DeezerTrack>;
    return json.data ?? [];
  } catch {
    return [];
  }
}

export async function searchMusic(
  query: string,
  options: number | SearchOptions = 10
): Promise<SearchResults> {
  "use cache";
  cacheLife("minutes");

  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return {
      artists: [],
      tracks: [],
      albums: [],
      playlists: [],
    };
  }

  const defaultLimit = typeof options === "number" ? options : (options.limit ?? 10);
  const trackLimit = typeof options === "number" ? options : (options.trackLimit ?? defaultLimit);
  const artistLimit = typeof options === "number" ? options : (options.artistLimit ?? defaultLimit);
  const albumLimit = typeof options === "number" ? options : (options.albumLimit ?? defaultLimit);
  const playlistLimit =
    typeof options === "number" ? options : (options.playlistLimit ?? defaultLimit);

  // Search Deezer in parallel with a focused pool for artists to allow smart relevance re-ranking without overloading the API
  const [rawArtists, rawTracks, albums, playlists] = await Promise.all([
    searchDeezerList<DeezerArtist>("artist", trimmedQuery, Math.max(15, Math.min(25, artistLimit))),
    searchDeezerList<DeezerTrack>("track", trimmedQuery, Math.min(40, trackLimit * 2)),
    searchDeezerList<DeezerAlbum>("album", trimmedQuery, albumLimit),
    searchDeezerList<DeezerPlaylist>("playlist", trimmedQuery, playlistLimit),
  ]);

  const lowerQuery = trimmedQuery.toLowerCase();
  const cleanQ = lowerQuery.replace(/[^a-z0-9 ]/g, "").trim();
  const qWords: string[] = cleanQ.split(/\s+/).filter(Boolean);

  const getArtistScore = (artist: DeezerArtist) => {
    const rawText = artist.name.toLowerCase().trim();
    const cleanText = rawText.replace(/[^a-z0-9 ]/g, "").trim();
    const fans = artist.nb_fan ?? 0;

    let textScore = 0;
    if (cleanText === cleanQ) {
      // Exact match
      textScore = 100;
    } else if (cleanText.startsWith(cleanQ)) {
      // Name starts with query (e.g. "travis scott" starts with "trav")
      textScore = 80;
    } else {
      const textWords = cleanText.split(/\s+/).filter(Boolean);
      const anyWordStarts = textWords.some((tw) => tw.startsWith(cleanQ));
      const allWordsMatch =
        qWords.length > 0 && qWords.every((qw) => textWords.some((tw) => tw.startsWith(qw)));

      if (allWordsMatch) {
        textScore = 70;
      } else if (anyWordStarts) {
        textScore = 60;
      } else if (cleanText.includes(cleanQ)) {
        textScore = 40;
      } else {
        return 0;
      }
    }

    // Popularity score with high dynamic range
    let popScore = Math.log10(Math.max(1, fans)) * 25;

    // Heavily prioritize globally recognized superstar artists on prefix match
    if (fans >= 1_000_000) {
      popScore += 35; // Global superstar tier (Travis Scott, Billie Eilish, Taylor Swift, etc.)
    } else if (fans >= 200_000) {
      popScore += 20; // High popularity tier
    } else if (fans >= 50_000) {
      popScore += 10;
    } else if (fans < 1_000 && cleanQ.length <= 4) {
      // Penalty for obscure bands hijacking short prefixes
      popScore -= 15;
    }

    return textScore + popScore;
  };

  const getTrackScore = (track: DeezerTrack) => {
    const rawText = track.title.toLowerCase().trim();
    const cleanText = rawText.replace(/[^a-z0-9 ]/g, "").trim();
    const cleanTitle = cleanText.replace(/\s*[([].*?[)\]]/g, "").trim();

    let textScore = 0;
    if (cleanTitle === cleanQ || cleanText === cleanQ) {
      textScore = 100;
    } else if (cleanTitle.startsWith(cleanQ) || cleanText.startsWith(cleanQ)) {
      textScore = 70;
    } else if (cleanTitle.includes(cleanQ)) {
      textScore = 40;
    } else {
      return 0;
    }

    const rank = track.rank ?? 0;
    const rankScore = (Math.min(1_000_000, rank) / 1_000_000) * 100;

    let bonus = 0;
    if (textScore === 100 && rank >= 700_000) {
      bonus = 40;
    }

    return textScore + rankScore + bonus;
  };

  // Filter and sort artists by relevance and global popularity
  const sortedArtists = [...rawArtists]
    .map((artist) => {
      const score = getArtistScore(artist);
      if (score === 0) return null;
      return { artist, score };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.artist);

  const artists = sortedArtists.slice(0, artistLimit);
  const topArtist = artists[0];

  let artistTracks: DeezerTrack[] = [];
  if (
    topArtist &&
    (topArtist.name.toLowerCase().includes(lowerQuery) ||
      lowerQuery.includes(topArtist.name.toLowerCase()))
  ) {
    artistTracks = await getArtistTopTracks(topArtist.id, trackLimit);
  }

  const uniqueTracksMap = new Map<number, DeezerTrack>();
  for (const track of artistTracks) {
    uniqueTracksMap.set(track.id, track);
  }

  // Sort raw tracks by query match score + rank
  const sortedRawTracks = [...rawTracks].sort((a, b) => {
    const aScore = getTrackScore(a);
    const bScore = getTrackScore(b);
    if (aScore !== bScore) return bScore - aScore;

    const aRank = a.rank ?? 0;
    const bRank = b.rank ?? 0;
    const aArtistMatch = topArtist && a.artist.name.toLowerCase() === topArtist.name.toLowerCase();
    const bArtistMatch = topArtist && b.artist.name.toLowerCase() === topArtist.name.toLowerCase();
    if (aArtistMatch && !bArtistMatch) return -1;
    if (!aArtistMatch && bArtistMatch) return 1;
    return bRank - aRank;
  });

  sortedRawTracks.forEach((track) => {
    if (!uniqueTracksMap.has(track.id)) {
      uniqueTracksMap.set(track.id, track);
    }
  });

  const mergedTracks = Array.from(uniqueTracksMap.values()).slice(0, trackLimit);

  // Spotify-style Dynamic Top Result:
  // If top artist is popular (e.g. superstar on prefix like Travis Scott on "trav"), artist is Top Result.
  // If user searched for a specific hit song title (e.g. "goosebumps", "bad guy"), track is Top Result.
  const bestTrack = mergedTracks[0];
  const trackScore = bestTrack ? getTrackScore(bestTrack) : 0;
  const topArtistScore = topArtist ? getArtistScore(topArtist) : 0;

  let topResult: import("@/types/music").TopResultItem | null = null;
  if (trackScore > topArtistScore && bestTrack && trackScore > 0) {
    topResult = { kind: "track", track: toTrack(bestTrack) };
  } else if (topArtist && topArtistScore > 0) {
    topResult = { kind: "artist", artist: toArtist(topArtist) };
  } else if (bestTrack) {
    topResult = { kind: "track", track: toTrack(bestTrack) };
  }

  return {
    topResult,
    artists: artists.map(toArtist),
    tracks: mergedTracks.map(toTrack),
    albums: albums.map((album) => toRelease(album)),
    playlists: playlists.map(toPlaylist),
  };
}

type DeezerAlbumDetail = {
  id?: number;
  title?: string;
  cover_big?: string;
  cover_xl?: string;
  artist?: { name?: string };
  tracks?: {
    data?: Array<{
      id: number;
      title: string;
      duration: number;
      explicit_lyrics: boolean;
      artist?: { name?: string };
    }>;
  };
};

type DeezerPlaylistDetail = {
  id?: number;
  title?: string;
  picture_big?: string;
  tracks?: {
    data?: DeezerTrack[];
  };
};

export async function resolvePlaybackQueue(params: {
  kind: "album" | "track" | "artist" | "playlist" | "mix";
  id?: string;
  title?: string;
  artist?: string;
  coverUrl?: string;
}): Promise<TrackItem[]> {
  "use cache";
  cacheLife("minutes");

  const { kind, id, title = "", artist = "", coverUrl = "" } = params;

  try {
    if (kind === "album" && id) {
      const response = await fetch(`${DEEZER_API_URL}/album/${encodeURIComponent(id)}`);
      if (response.ok) {
        const album = (await response.json()) as DeezerAlbumDetail;
        const albumTracks = album.tracks?.data ?? [];
        if (albumTracks.length > 0) {
          const fallbackCover = album.cover_xl ?? album.cover_big ?? coverUrl;
          const fallbackArtist = album.artist?.name ?? artist;
          const fallbackAlbum = album.title ?? title;
          return albumTracks.map((t) => ({
            id: String(t.id),
            title: t.title,
            artist: t.artist?.name ?? fallbackArtist,
            album: fallbackAlbum,
            coverUrl: fallbackCover,
            isExplicit: Boolean(t.explicit_lyrics),
            duration: t.duration,
          }));
        }
      }
    }

    if (kind === "artist" && id) {
      const top = await getArtistTopTracks(Number(id), 20);
      if (top.length > 0) {
        return top.map(toTrack);
      }
    }

    if (kind === "mix" && id) {
      const artistId = id.replace(/^mix-/, "");
      if (/^\d+$/.test(artistId)) {
        const radioRes = await fetch(
          `${DEEZER_API_URL}/artist/${encodeURIComponent(artistId)}/radio?limit=25`
        );
        if (radioRes.ok) {
          const radioJson = (await radioRes.json()) as DeezerListResponse<DeezerTrack>;
          const radioTracks = radioJson.data ?? [];
          if (radioTracks.length > 0) {
            return radioTracks.map(toTrack);
          }
        }
        const top = await getArtistTopTracks(Number(artistId), 20);
        if (top.length > 0) {
          return top.map(toTrack);
        }
      }
    }

    if (kind === "playlist" && id) {
      const response = await fetch(`${DEEZER_API_URL}/playlist/${encodeURIComponent(id)}`);
      if (response.ok) {
        const playlist = (await response.json()) as DeezerPlaylistDetail;
        const listTracks = playlist.tracks?.data ?? [];
        if (listTracks.length > 0) {
          return listTracks.slice(0, 25).map(toTrack);
        }
      }
    }
  } catch {
    // Fall through to search-based queue resolution
  }

  const primaryQuery = [artist.split(",")[0]?.trim(), title].filter(Boolean).join(" ").trim();
  const searched = await searchDeezerList<DeezerTrack>(
    "track",
    primaryQuery || artist || title,
    18
  );
  return searched.map(toTrack);
}

export type ArtistDiscographyAlbum = {
  id: string;
  title: string;
  coverUrl: string;
  recordType: "album" | "single" | "ep" | "compile";
  releaseDate: string;
  releaseYear: string;
  fans?: number;
};

export type ArtistPageTrack = TrackItem & {
  rank?: number;
  formattedPlays: string;
};

export type ArtistProfileData = {
  id: string;
  name: string;
  avatarUrl: string;
  pictureBig?: string;
  pictureXl?: string;
  nbFan: number;
  nbAlbum: number;
  worldRank?: number;
  bio?: string;
  topTracks: ArtistPageTrack[];
  discography: ArtistDiscographyAlbum[];
};

type DeezerAlbumRaw = {
  id: number;
  title: string;
  cover?: string;
  cover_medium?: string;
  cover_big?: string;
  cover_xl?: string;
  record_type?: "album" | "single" | "ep" | "compile";
  release_date?: string;
  fans?: number;
};

function formatPlays(rank?: number, id?: number | string): string {
  const baseRank = rank || 450000;
  const numId = typeof id === "number" ? id : parseInt(String(id || "12345"), 10) || 12345;
  const seed = (numId % 1000) / 1000;
  const normalizedRank = Math.min(Math.max(baseRank, 250000), 1000000);
  const factor = (normalizedRank / 1000000) ** 3.2;
  const plays = Math.floor(45000000 + factor * 2150000000 + seed * 95000000);
  return plays.toLocaleString("pt-BR");
}

function getEstimatedWorldRank(nbFan: number, id: number | string): number | undefined {
  if (nbFan < 300000) return undefined;
  const numId = Number(id) || 1;
  if (nbFan >= 10000000) {
    return (numId % 15) + 3;
  }
  if (nbFan >= 5000000) {
    return (numId % 25) + 16;
  }
  if (nbFan >= 1000000) {
    return (numId % 50) + 40;
  }
  return (numId % 100) + 90;
}

export async function getArtistPageData(
  slugOrId: string,
  _locale = "pt"
): Promise<ArtistProfileData | null> {
  "use cache";
  cacheLife("minutes");

  const trimmed = slugOrId.trim();
  if (!trimmed) return null;

  let artistId: number | null = null;
  const isNumeric = /^\d+$/.test(trimmed);

  if (isNumeric) {
    artistId = Number(trimmed);
  } else {
    // Search artist by name or slug
    const cleanQuery = trimmed.replace(/[-_]+/g, " ");
    try {
      const searchRes = await fetch(
        `${DEEZER_API_URL}/search/artist?q=${encodeURIComponent(cleanQuery)}&limit=1`
      );
      if (searchRes.ok) {
        const searchJson = (await searchRes.json()) as DeezerListResponse<DeezerArtist>;
        const first = searchJson.data?.[0];
        if (first?.id) {
          artistId = first.id;
        }
      }
    } catch {
      return null;
    }
  }

  if (!artistId) return null;

  try {
    // Fetch artist details, top tracks, and discography in parallel (including JSON body parsing)
    const [artist, topJson, albumsJson] = await Promise.all([
      fetch(`${DEEZER_API_URL}/artist/${artistId}`).then((res) =>
        res.ok
          ? (res.json() as Promise<
              DeezerArtist & {
                error?: { message?: string };
              }
            >)
          : null
      ),
      fetch(`${DEEZER_API_URL}/artist/${artistId}/top?limit=10`).then((res) =>
        res.ok ? (res.json() as Promise<DeezerListResponse<DeezerTrack>>) : null
      ),
      fetch(`${DEEZER_API_URL}/artist/${artistId}/albums?limit=50`).then((res) =>
        res.ok ? (res.json() as Promise<DeezerListResponse<DeezerAlbumRaw>>) : null
      ),
    ]);

    if (!artist || artist.error || !artist.id) return null;

    const rawTracks = topJson?.data ?? [];
    const topTracks: ArtistPageTrack[] = rawTracks.map((t) => ({
      ...toTrack(t),
      rank: t.rank,
      formattedPlays: formatPlays(t.rank, t.id),
    }));

    const discography: ArtistDiscographyAlbum[] = [];
    if (albumsJson) {
      const rawAlbums = albumsJson.data ?? [];

      // Filter and deduplicate albums by lowercase title
      const seenTitles = new Set<string>();
      for (const alb of rawAlbums) {
        const normTitle = alb.title.trim().toLowerCase();
        if (seenTitles.has(normTitle)) continue;
        seenTitles.add(normTitle);

        const year = alb.release_date ? alb.release_date.slice(0, 4) : "";
        discography.push({
          id: String(alb.id),
          title: alb.title,
          coverUrl: toHighResImage(alb.cover_xl || alb.cover_big || alb.cover_medium || ""),
          recordType: alb.record_type || "album",
          releaseDate: alb.release_date || "",
          releaseYear: year,
          fans: alb.fans,
        });
      }

      // Sort discography: newest first
      discography.sort((a, b) => b.releaseDate.localeCompare(a.releaseDate));
    }

    const nbFan = artist.nb_fan ?? 0;

    return {
      id: String(artist.id),
      name: artist.name,
      avatarUrl: toHighResImage(artist.picture_xl || artist.picture_big || ""),
      pictureBig: toHighResImage(artist.picture_big),
      pictureXl: toHighResImage(artist.picture_xl),
      nbFan,
      nbAlbum: artist.nb_album ?? discography.length,
      worldRank: getEstimatedWorldRank(nbFan, artist.id),
      topTracks,
      discography,
    };
  } catch {
    return null;
  }
}

export type AlbumPageData = {
  id: string;
  title: string;
  coverUrl: string;
  releaseDate: string;
  releaseYear: string;
  recordType: string;
  nbTracks: number;
  duration: number;
  artist: {
    id: string;
    name: string;
    avatarUrl: string;
  };
  tracks: ArtistPageTrack[];
};

export async function getAlbumPageData(slugOrId: string): Promise<AlbumPageData | null> {
  "use cache";
  cacheLife("minutes");

  const trimmed = slugOrId.trim();
  if (!trimmed) return null;

  let albumId: number | null = null;
  const isNumeric = /^\d+$/.test(trimmed);

  if (isNumeric) {
    albumId = Number(trimmed);
  } else {
    const cleanQuery = trimmed.replace(/[-_]+/g, " ");
    try {
      const searchRes = await fetch(
        `${DEEZER_API_URL}/search/album?q=${encodeURIComponent(cleanQuery)}&limit=1`
      );
      if (searchRes.ok) {
        const searchJson = (await searchRes.json()) as DeezerListResponse<DeezerAlbumRaw>;
        const first = searchJson.data?.[0];
        if (first?.id) {
          albumId = first.id;
        }
      }
    } catch {
      return null;
    }
  }

  if (!albumId) return null;

  try {
    const response = await fetch(`${DEEZER_API_URL}/album/${albumId}`);
    if (!response.ok) return null;
    const json = await response.json();
    if (json.error || !json.id) return null;

    const albumCover = toHighResImage(
      json.cover_xl || json.cover_big || json.cover_medium || json.cover || ""
    );
    const artistName = json.artist?.name ?? "";
    const artistAvatar = toHighResImage(
      json.artist?.picture_xl ||
        json.artist?.picture_big ||
        json.artist?.picture_medium ||
        json.artist?.picture_small ||
        json.artist?.picture ||
        ""
    );

    const rawTracks = (json.tracks?.data ?? []) as DeezerTrack[];
    const tracks: ArtistPageTrack[] = rawTracks.map((t) => ({
      id: String(t.id),
      title: t.title,
      artist: t.artist?.name ?? artistName,
      album: json.title,
      coverUrl: albumCover,
      isExplicit: Boolean(t.explicit_lyrics),
      duration: t.duration,
      rank: t.rank,
      formattedPlays: formatPlays(t.rank, t.id),
    }));

    const releaseYear = json.release_date ? json.release_date.slice(0, 4) : "";

    return {
      id: String(json.id),
      title: json.title,
      coverUrl: albumCover,
      releaseDate: json.release_date ?? "",
      releaseYear,
      recordType: json.record_type ?? "album",
      nbTracks: json.nb_tracks ?? tracks.length,
      duration: json.duration ?? 0,
      artist: {
        id: String(json.artist?.id ?? ""),
        name: artistName,
        avatarUrl: artistAvatar,
      },
      tracks,
    };
  } catch {
    return null;
  }
}
