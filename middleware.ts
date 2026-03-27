import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;

    // Admin routes — require admin role (skip the login page itself)
    if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
      if (!token) {
        return NextResponse.redirect(new URL("/admin/login", req.url));
      }
      if (token.role !== "admin") {
        return NextResponse.redirect(new URL("/admin/login?error=NotAdmin", req.url));
      }
    }

    // Dashboard routes — require authenticated user
    if (pathname.startsWith("/dashboard")) {
      if (!token) {
        return NextResponse.redirect(new URL("/auth/login", req.url));
      }
    }

    // Subscribe page — require authentication
    if (pathname === "/subscribe") {
      if (!token) {
        return NextResponse.redirect(new URL("/auth/login?redirect=/subscribe", req.url));
      }
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Always return true — let the middleware function above handle all routing logic.
      // This prevents withAuth from auto-redirecting to /api/auth/signin (HTML)
      // which would break NextAuth's own JSON endpoints.
      authorized: () => true,
    },
    pages: {
      signIn: "/auth/login",
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/subscribe",
  ],
};
