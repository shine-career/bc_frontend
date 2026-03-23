import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Helper function to decode JWT payload and check expiration
 * Works in Edge Runtime (atob is available in Edge Runtime)
 */
function isTokenValid(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return false;
    }

    // Decode base64url payload (Edge Runtime compatible)
    const payload = parts[1];
    // Convert base64url to base64
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    // Add padding if needed
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);

    // Decode using atob (available in Edge Runtime)
    const decoded = atob(padded);
    const parsed = JSON.parse(decoded);

    // Check expiration
    if (!parsed.exp) {
      return false;
    }

    const now = Math.floor(Date.now() / 1000);
    return parsed.exp > now;
  } catch {
    return false;
  }
}

// Define public routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/login",
  "/auth",
  "/auth/google",
  "/auth/google/callback",
  "/auth/success",
  "/auth-flow-demo",
  "/auth-showcase",
  "/metamask-demo",
  "/modal-test",
  "/token-debug",
  "/unicode-test",
  "/manifest.json", // PWA manifest file
  "/locales", // i18n locale files
];

// Helper function to check if a path is public
function isPublicRoute(pathname: string): boolean {
  // Check for static files that should always be public
  if (
    pathname.startsWith("/manifest.json") ||
    pathname.startsWith("/locales/") ||
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/")
  ) {
    return true;
  }

  // Exact match or starts with route path
  return PUBLIC_ROUTES.some((route) => {
    if (pathname === route) return true;
    if (route !== "/" && pathname.startsWith(route + "/")) return true;
    return false;
  });
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  // Check if route is public
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Check for auth_token in cookies
  const authToken = request.cookies.get("auth_token");

  // Validate token if it exists
  let isTokenValidValue = false;
  if (authToken?.value) {
    isTokenValidValue = isTokenValid(authToken.value);
  }

  // If no auth token or token is invalid/expired, redirect to home
  if (!authToken || !isTokenValidValue) {
    const url = request.nextUrl.clone();
    url.pathname = "/";
    url.search = ""; // Keep URL clean

    return NextResponse.redirect(url);
  }

  // Token exists and is valid, allow access
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js)$).*)",
  ],
};
