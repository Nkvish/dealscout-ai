import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/auth/session";
import { COUNTRY_COOKIE } from "@/lib/countries";
import { mapGeoCountry } from "@/lib/geoCountry";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // /admin/login itself must stay reachable, everything else under /admin
  // requires a valid session.
  if (pathname === "/admin/login") return NextResponse.next();

  if (pathname.startsWith("/admin")) {
    const token = req.cookies.get(SESSION_COOKIE.name)?.value;
    const session = token ? await verifySessionToken(token) : null;

    if (!session) {
      const loginUrl = new URL("/admin/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // First-visit geo-detection: only set the cookie if the visitor hasn't
  // already picked a country (via CountrySelector) — never override an
  // explicit choice.
  const res = NextResponse.next();
  if (!req.cookies.get(COUNTRY_COOKIE)?.value) {
    const detected = mapGeoCountry(req.headers.get("x-vercel-ip-country"));
    if (detected) {
      res.cookies.set(COUNTRY_COOKIE, detected, {
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
  }
  return res;
}

export const config = {
  matcher: [
    /*
     * Run on everything except: Next.js internals, static files, and API
     * routes (API routes don't render the country selector and shouldn't
     * pay this cost).
     */
    "/((?!_next/static|_next/image|favicon.ico|api/).*)",
  ],
};
