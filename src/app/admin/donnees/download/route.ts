import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { callApi } from "@/lib/api/client";
import { apiFilters, datasetFiltersOf, datasetQuery } from "@/lib/dataset/filters";

/**
 * Streams the voices matching the filters of the "Données" page from the API to the browser,
 * as a ZIP with the audio files (default) or as the CSV alone, so the access token never
 * leaves the server. Failures go back to the page, with the same filters and a reason the
 * page turns into a human message.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const filters = datasetFiltersOf(Object.fromEntries(params));
  const csv = params.get("format") === "csv";
  const query = apiFilters(filters);

  const result = await callApi((api) =>
    csv
      ? api.GET("/api/v1/admin/exports/dataset.csv", { params: { query }, parseAs: "stream" })
      : api.GET("/api/v1/admin/exports/dataset.zip", { params: { query }, parseAs: "stream" }),
  );

  if (!result.ok || !result.data) {
    const back = datasetQuery(filters);
    back.set("erreur", result.ok ? "failed" : result.failure);
    redirect(`/admin/donnees?${back.toString()}`);
  }

  const headers = new Headers({
    "Content-Type": result.response.headers.get("Content-Type") ?? (csv ? "text/csv" : "application/zip"),
    "Content-Disposition":
      result.response.headers.get("Content-Disposition") ??
      `attachment; filename="kumakaan-export.${csv ? "csv" : "zip"}"`,
  });
  return new Response(result.data, { headers });
}
