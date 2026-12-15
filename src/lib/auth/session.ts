import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { EMAIL_COOKIE, TOKEN_COOKIE, readClaims, type WebRole } from "./token";

export type Viewer = {
  role: WebRole;
  email: string;
};

/**
 * Signed-in web account, read from the cookies set at login.
 * Returns null when there is no cookie or the token has expired.
 */
export async function getViewer(): Promise<Viewer | null> {
  const store = await cookies();
  // The expiry check reads the clock: keep it out of any prerender.
  await io();
  const jwt = store.get(TOKEN_COOKIE)?.value;
  const claims = jwt ? readClaims(jwt) : null;
  if (!claims) return null;
  return { role: claims.role, email: store.get(EMAIL_COOKIE)?.value ?? "" };
}
