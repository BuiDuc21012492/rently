import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_ROLE,
  AUTH_ACCESS_TOKEN_COOKIE_NAME,
  AUTH_ROLE_COOKIE_NAME
} from "@/constants/app.constant";
import { ADMIN_ROUTE_PREFIX, PROTECTED_ROUTE_PREFIXES, ROUTES } from "@/constants/routes.constant";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const accessToken = request.cookies.get(AUTH_ACCESS_TOKEN_COOKIE_NAME)?.value;
  const role = request.cookies.get(AUTH_ROLE_COOKIE_NAME)?.value;

  if (isProtectedPath(pathname) && !accessToken) {
    return redirectToLogin(request);
  }

  if (pathname.startsWith(ADMIN_ROUTE_PREFIX) && role !== ADMIN_ROLE) {
    return redirectToLogin(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cart/:path*", "/profile/:path*", "/create-product/:path*", "/admin/:path*"]
};

function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some((routePrefix) => pathname.startsWith(routePrefix));
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = ROUTES.login;
  url.search = "";
  return NextResponse.redirect(url);
}
