import type { components } from "@/lib/api/schema";

type RecordingStatus = components["schemas"]["RecordingStatus"];

/** Filters of the "Données" page, as read from its address (shareable) and as sent to the API. */
export type DatasetFilters = {
  language: string;
  status: RecordingStatus;
  /** First day, YYYY-MM-DD, or empty. */
  from: string;
  /** Last day (included), YYYY-MM-DD, or empty. */
  to: string;
  q: string;
  page: number;
};

const statuses: RecordingStatus[] = ["en_attente", "valide", "rejete", "retire"];
const DAY = /^\d{4}-\d{2}-\d{2}$/;

type Raw = Partial<Record<"langue" | "statut" | "du" | "au" | "q" | "page", string | string[]>>;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

/** Reads the query of the page; anything unknown falls back to the default (validated voices). */
export function datasetFiltersOf(params: Raw): DatasetFilters {
  const page = Number.parseInt(first(params.page) || "1", 10);
  const status = statuses.find((item) => item === first(params.statut));
  const day = (value: string) => (DAY.test(value) ? value : "");
  return {
    language: first(params.langue).trim(),
    status: status ?? "valide",
    from: day(first(params.du)),
    to: day(first(params.au)),
    q: first(params.q).trim(),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
  };
}

/** True when the first day is after the last one: the API refuses it, the page explains it instead. */
export function datesInverted(filters: DatasetFilters): boolean {
  return Boolean(filters.from && filters.to && filters.from > filters.to);
}

/** Query string of the filters in the page's own words (empty values and defaults left out). */
export function datasetQuery(filters: DatasetFilters, page = 1): URLSearchParams {
  const query = new URLSearchParams();
  if (filters.language) query.set("langue", filters.language);
  if (filters.status !== "valide") query.set("statut", filters.status);
  if (filters.from) query.set("du", filters.from);
  if (filters.to) query.set("au", filters.to);
  if (filters.q) query.set("q", filters.q);
  if (page > 1) query.set("page", String(page));
  return query;
}

/** The filters as the API names them. */
export function apiFilters(filters: DatasetFilters) {
  return {
    languageCode: filters.language || undefined,
    status: filters.status,
    dateFrom: filters.from || undefined,
    dateTo: filters.to || undefined,
    q: filters.q || undefined,
  };
}
