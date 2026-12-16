import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { callApi } from "@/lib/api/client";

/**
 * Streams the validated recordings from the API to the browser, as a ZIP with the audio
 * files (default) or as the CSV alone, so the access token never leaves the server.
 * Failures go back to the export page with a reason the page turns into a human message.
 */
export async function GET(request: NextRequest) {
  const language = request.nextUrl.searchParams.get("langue") || undefined;
  const csv = request.nextUrl.searchParams.get("format") === "csv";
  const query = language ? { languageCode: language } : {};

  const result = await callApi((api) =>
    csv
      ? api.GET("/api/v1/admin/exports/dataset.csv", { params: { query }, parseAs: "stream" })
      : api.GET("/api/v1/admin/exports/dataset.zip", { params: { query }, parseAs: "stream" }),
  );

  if (!result.ok || !result.data) {
    const reason = result.ok ? "failed" : result.failure;
    redirect(`/admin/export?erreur=${reason}`);
  }

  const headers = new Headers({
    "Content-Type": result.response.headers.get("Content-Type") ?? (csv ? "text/csv" : "application/zip"),
    "Content-Disposition":
      result.response.headers.get("Content-Disposition") ??
      `attachment; filename="kumakaan-export.${csv ? "csv" : "zip"}"`,
  });
  return new Response(result.data, { headers });
}
