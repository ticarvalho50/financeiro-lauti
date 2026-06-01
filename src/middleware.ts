import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC = ["/login"];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  const session = request.cookies.get("finance_saver_session")?.value;
  const isAuth = session === "authenticated";
  const isPublic = PUBLIC.some((p) => pathname.startsWith(p));

  if (!isAuth && !isPublic) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (isAuth && pathname === "/login") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
