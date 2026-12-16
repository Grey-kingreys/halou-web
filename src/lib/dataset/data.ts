import "server-only";
import { callApi, type ApiFailure } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";
import { apiFilters, type DatasetFilters } from "./filters";

export type DatasetRow = components["schemas"]["DatasetRowOut"];

/** Number of rows shown per page (the API accepts up to 100). */
export const DATASET_PAGE_SIZE = 20;

export type DatasetPage =
  | { ok: true; rows: DatasetRow[]; total: number; languages: { code: string; name: string }[] }
  | { ok: false; failure: ApiFailure };

/** One page of the dataset for the filters, with the languages for the filter and the names. */
export async function loadDataset(filters: DatasetFilters): Promise<DatasetPage> {
  const [rows, languages] = await Promise.all([
    callApi((api) =>
      api.GET("/api/v1/admin/dataset", {
        params: {
          query: {
            ...apiFilters(filters),
            offset: (filters.page - 1) * DATASET_PAGE_SIZE,
            limit: DATASET_PAGE_SIZE,
          },
        },
      }),
    ),
    callApi((api) => api.GET("/api/v1/admin/languages")),
  ]);
  if (!rows.ok) return rows;
  return {
    ok: true,
    rows: rows.data.items,
    total: rows.data.total,
    languages: languages.ok ? languages.data.map((item) => ({ code: item.code, name: item.name })) : [],
  };
}
