/** @format */

import { withAuth } from "next-auth/middleware";
import { NextRequest, NextResponse } from "next/server";

export default function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-pathname", req.nextUrl.pathname);

  const publicPath = ["/login", "/signup"];
  const isPublicPath = publicPath.includes(path);
  const token =
    req.cookies.get("next-auth.session-token")?.value ??
    req.cookies.get("__Secure-next-auth.session-token")?.value;

  if (isPublicPath && token) {
    return NextResponse.redirect(new URL("/hub/event-types", req.nextUrl));
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/signup",
    "/login",
    "/hub/:path*",
    // "/hub/event-types/new", "/hub/event-types/create-new"
  ],
};
