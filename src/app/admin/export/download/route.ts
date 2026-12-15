import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { callApi } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { languageLabels } from "@/lib/labels";

type Language = components["schemas"]["Language"];

/**
 * Streams the Hugging Face archive from the API to the browser, so the JWT
 * never leaves the server. Failures go back to the export page with a
 * reason the page turns into a human message.
 */
export async function GET(request: NextRequest) {
  const requested = request.nextUrl.searchParams.get("langue");
  const language =
    requested && requested in languageLabels ? (requested as Language) : undefined;

  const result = await callApi((api) =>
    api.GET("/api/v1/export/huggingface", {
      params: { query: language ? { language } : {} },
      parseAs: "stream",
    }),
  );

  if (!result.ok || !result.data) {
    const reason = result.ok ? "failed" : result.failure;
    redirect(`/admin/export?erreur=${reason}`);
  }

  const headers = new Headers({
    "Content-Type": result.response.headers.get("Content-Type") ?? "application/zip",
    "Content-Disposition":
      result.response.headers.get("Content-Disposition") ??
      'attachment; filename="kumakaan-export.zip"',
  });
  return new Response(result.data, { headers });
}
