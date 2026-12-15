import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/auth/refresh";
import {
  EMAIL_COOKIE,
  NAME_COOKIE,
  REFRESH_COOKIE,
  REFRESH_MAX_AGE,
  ROLE_COOKIE,
  TOKEN_COOKIE,
  cookieOptions,
  homePath,
} from "@/lib/auth/token";

function redirectToLogin(request: NextRequest, expired: boolean) {
  const url = new URL("/login", request.url);
  if (expired) url.searchParams.set("expired", "1");
  const response = NextResponse.redirect(url);
  if (expired) {
    for (const name of [TOKEN_COOKIE, REFRESH_COOKIE, EMAIL_COOKIE, ROLE_COOKIE, NAME_COOKIE]) {
      response.cookies.delete(name);
    }
  }
  return response;
}

/**
 * Optimistic access control. Keeps each role in its own space and renews
 * the access token with the refresh token when it has expired, so the
 * pages always receive a valid session. The API still checks every call.
 */
export async function proxy(request: NextRequest) {
  const access = request.cookies.get(TOKEN_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  const role = request.cookies.get(ROLE_COOKIE)?.value;

  if ((!access && !refresh) || !role) return redirectToLogin(request, false);

  const space = request.nextUrl.pathname.startsWith("/admin")
    ? "/admin"
    : "/collaborator";
  if (homePath(role) !== space) {
    return NextResponse.redirect(new URL(homePath(role), request.url));
  }

  if (access) return NextResponse.next();

  // The access cookie has expired: renew it before the page renders.
  const tokens = await refreshSession(refresh!);
  if (!tokens) return redirectToLogin(request, true);

  // Make the new tokens visible to the page rendered in this same request.
  request.cookies.set(TOKEN_COOKIE, tokens.accessToken);
  request.cookies.set(REFRESH_COOKIE, tokens.refreshToken);
  const response = NextResponse.next({ request });
  response.cookies.set(TOKEN_COOKIE, tokens.accessToken, cookieOptions(tokens.expiresIn));
  response.cookies.set(REFRESH_COOKIE, tokens.refreshToken, cookieOptions(REFRESH_MAX_AGE));
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/collaborator/:path*"],
};
