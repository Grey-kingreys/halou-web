import { NextResponse, type NextRequest } from "next/server";
import { TOKEN_COOKIE, homePath, readClaims } from "@/lib/auth/token";

/**
 * Optimistic access control: decodes the role carried by the cookie JWT
 * and keeps each role in its own space. The API still checks every call.
 */
export function proxy(request: NextRequest) {
  const jwt = request.cookies.get(TOKEN_COOKIE)?.value;
  const claims = jwt ? readClaims(jwt) : null;

  if (!claims) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const requiredRole = request.nextUrl.pathname.startsWith("/admin")
    ? "ADMIN"
    : "COLLABORATOR";
  if (claims.role !== requiredRole) {
    return NextResponse.redirect(new URL(homePath(claims.role), request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/collaborator/:path*"],
};
