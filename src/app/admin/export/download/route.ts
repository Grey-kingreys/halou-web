import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { callApi } from "@/lib/api/client";

/**
 * Streams the validated recordings CSV from the API to the browser, so the access
 * token never leaves the server. Failures go back to the export page with a
 * reason the page turns into a human message.
 */
export async function GET(request: NextRequest) {
  const language = request.nextUrl.searchParams.get("langue") || undefined;

  const result = await callApi((api) =>
    api.GET("/api/v1/admin/exports/dataset.csv", {
      params: { query: language ? { languageCode: language } : {} },
      parseAs: "stream",
    }),
  );

  if (!result.ok || !result.data) {
    const reason = result.ok ? "failed" : result.failure;
    redirect(`/admin/export?erreur=${reason}`);
  }

  const headers = new Headers({
    "Content-Type": result.response.headers.get("Content-Type") ?? "text/csv",
    "Content-Disposition":
      result.response.headers.get("Content-Disposition") ??
      'attachment; filename="kumakaan-export.csv"',
  });
  return new Response(result.data, { headers });
}
