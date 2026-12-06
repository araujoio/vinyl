export type ReleaseItem = {
  id: string;
  title: string;
  artist: string;
  coverUrl: string;
  kind?: "album" | "track";
};

export type ArtistItem = {
  id: string;
  name: string;
  avatarUrl: string;
};

export type TrackItem = {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  isExplicit: boolean;
  duration: number;
};

export type PlaylistItem = {
  id: string;
  title: string;
  owner: string;
  coverUrl: string;
};

export type HeroMixItem = {
  id: string;
  artist: string;
  type: "radio" | "mix";
  topContextKey: "similarTo" | "madeForYou";
  bottomCaptionKey: "basedOnRecent" | "madeForYou";
  artistsList: string[];
  hasMoreArtists?: boolean;
  thumbnailUrl: string;
  bgImageUrl: string;
  topContext?: string;
  title?: string;
  artistsText?: string;
  bottomCaption?: string;
};

export type TopResultItem =
  | { kind: "artist"; artist: ArtistItem }
  | { kind: "track"; track: TrackItem }
  | { kind: "album"; album: ReleaseItem };

export type SearchResults = {
  topResult?: TopResultItem | null;
  artists: ArtistItem[];
  tracks: TrackItem[];
  albums: ReleaseItem[];
  playlists: PlaylistItem[];
};

export type YouTubeVideoCandidate = {
  videoId: string;
  title: string;
  channel: string;
  durationText?: string;
  thumbnailUrl: string;
};

export type LyricLine = {
  time: number;
  text: string;
};

export type TrackLyrics = {
  synced: boolean;
  lines: LyricLine[];
};

export type ArtistSummary = {
  id: string;
  name: string;
  avatarUrl: string;
  nbFan?: number;
  bio?: string;
};

export type HomeGenreKey = "pop" | "rock" | "electronic";

export type TrackMediaPayload = {
  videos: YouTubeVideoCandidate[];
  lyrics: TrackLyrics | null;
  artistSummary?: ArtistSummary | null;
};
