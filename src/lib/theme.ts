import "server-only";
import { cookies } from "next/headers";

/** Cookie holding the color mode chosen by the user. Light when absent. */
export const THEME_COOKIE = "kk_theme";

export type Theme = "light" | "dark";

/** Lifetime of the choice: one year, in seconds. */
export const THEME_MAX_AGE = 365 * 24 * 60 * 60;

export function asTheme(value: unknown): Theme {
  return value === "dark" ? "dark" : "light";
}

/** Color mode of the current visitor, read on the server so the first paint is right. */
export async function readTheme(): Promise<Theme> {
  const store = await cookies();
  return asTheme(store.get(THEME_COOKIE)?.value);
}
