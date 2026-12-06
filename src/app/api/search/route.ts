import type { NextRequest } from "next/server";
import { searchMusic } from "@/services/deezer";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const results = await searchMusic(query, { trackLimit: 15, limit: 8 });
  return Response.json(results);
}
