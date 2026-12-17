import type { NextRequest } from "next/server";
import { authedApi } from "@/lib/api/client";

/**
 * Streams the audio of one validated sample from the API to the browser's
 * player, so the access token never leaves the server. The Range header is
 * passed on so that the player can jump to any moment.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const range = request.headers.get("range");
  const api = await authedApi();

  let outcome;
  try {
    outcome = await api.GET("/api/v1/collaborator/samples/{recording_id}/audio", {
      params: { path: { recording_id: id } },
      headers: range ? { Range: range } : undefined,
      parseAs: "stream",
    });
  } catch {
    return new Response(null, { status: 502 });
  }

  const { data, response } = outcome;
  if (!response.ok || !data) return new Response(null, { status: response.status || 502 });

  const headers = new Headers();
  for (const name of ["content-type", "content-length", "content-range", "accept-ranges"]) {
    const value = response.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("cache-control", "private, no-store");
  return new Response(data, { status: response.status, headers });
}
