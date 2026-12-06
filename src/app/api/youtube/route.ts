import type { NextRequest } from "next/server";
import { fetchArtistSummary, fetchTrackLyrics, searchYouTubeVideos } from "@/services/youtube";
import type { TrackMediaPayload } from "@/types/music";

export async function GET(request: NextRequest) {
  const title = request.nextUrl.searchParams.get("title")?.trim() ?? "";
  const artist = request.nextUrl.searchParams.get("artist")?.trim() ?? "";
  const locale = request.nextUrl.searchParams.get("locale")?.trim() || "pt";

  if (!title && !artist) {
    return Response.json({ videos: [], lyrics: null } satisfies TrackMediaPayload, { status: 400 });
  }

  const [videos, lyrics, artistSummary] = await Promise.all([
    searchYouTubeVideos(title, artist),
    fetchTrackLyrics(title, artist),
    fetchArtistSummary(artist, locale),
  ]);

  return Response.json({
    videos,
    lyrics,
    artistSummary,
  } satisfies TrackMediaPayload);
}
