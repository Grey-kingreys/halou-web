import "server-only";
import { cookies } from "next/headers";
import {
  EMAIL_COOKIE,
  REFRESH_COOKIE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
} from "./token";

export type Viewer = {
  /** Role name given by the API, for example "Linguiste". */
  role: string;
  email: string;
};

/**
 * Signed-in back-office account, read from the cookies set at login.
 * Returns null when there is no session. An expired access token still
 * counts while the refresh token lives: the proxy renews it on the next
 * visit of a protected page.
 */
export async function getViewer(): Promise<Viewer | null> {
  const store = await cookies();
  const hasSession = store.has(TOKEN_COOKIE) || store.has(REFRESH_COOKIE);
  const role = store.get(ROLE_COOKIE)?.value;
  if (!hasSession || !role) return null;
  return { role, email: store.get(EMAIL_COOKIE)?.value ?? "" };
}
