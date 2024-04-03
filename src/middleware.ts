/** @format */

import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const path = req.nextUrl.pathname;
    console.log("tok", req.nextauth.token, path)

    const publicPath = [
      "/login",
      "/signup",
      "/hub",

    ];
    const isPublicPath = publicPath.includes(path);
    
    // if (isPublicPath && req.nextauth.token) {
    //   return NextResponse.redirect(new URL("/hub/event-types", req.nextUrl));
    // }

    // if (isPublicPath && !req.nextauth.token) {
    //   return NextResponse.redirect(new URL("/login", req.nextUrl));
    // }
    if (req.nextUrl.pathname.startsWith("/hub") && !req.nextauth.token) {
      return NextResponse.rewrite(
        new URL(
          "/login",
          req.url,
        ),
      );
    }
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  },
);

export const config = {
  matcher: [
    // "/login",
    // "/signup",
    "/hub/:path*"
  ],
};
