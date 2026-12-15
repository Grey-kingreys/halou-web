"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { THEME_COOKIE, THEME_MAX_AGE, asTheme } from "./theme";

/** Remembers the color mode (light or dark) chosen with the "Mode sombre" switch. */
export async function setTheme(theme: string): Promise<void> {
  const store = await cookies();
  store.set(THEME_COOKIE, asTheme(theme), {
    path: "/",
    maxAge: THEME_MAX_AGE,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
