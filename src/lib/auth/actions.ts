"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  EMAIL_COOKIE,
  NAME_COOKIE,
  REFRESH_COOKIE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
} from "./token";

/**
 * Ends the session. The API has no logout route (the tokens simply
 * expire), so signing out only clears the cookies.
 */
export async function logout(): Promise<void> {
  const store = await cookies();
  for (const name of [TOKEN_COOKIE, REFRESH_COOKIE, EMAIL_COOKIE, ROLE_COOKIE, NAME_COOKIE]) {
    store.delete(name);
  }
  redirect("/login");
}
