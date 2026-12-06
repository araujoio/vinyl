import type { NextRequest } from "next/server";
import { resolvePlaybackQueue } from "@/services/deezer";

const VALID_KINDS = new Set(["album", "track", "artist", "playlist", "mix"]);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const rawKind = params.get("kind") ?? "track";
  const kind = (VALID_KINDS.has(rawKind) ? rawKind : "track") as
    | "album"
    | "track"
    | "artist"
    | "playlist"
    | "mix";

  const tracks = await resolvePlaybackQueue({
    kind,
    id: params.get("id") ?? undefined,
    title: params.get("title") ?? undefined,
    artist: params.get("artist") ?? undefined,
    coverUrl: params.get("coverUrl") ?? undefined,
  });

  return Response.json({ tracks });
}
