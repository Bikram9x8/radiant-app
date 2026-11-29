import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Homepage: logged-in visitors go to their dashboard (this used to happen inside app/page.tsx,
    // which made the homepage render fresh for everyone; now the page itself can be cached)
    if (path === "/") {
      return token ? NextResponse.redirect(new URL("/dashboard", req.url)) : NextResponse.next();
    }

    // Admin-only routes
    if (path.startsWith("/admin")) {
      if (!token || token.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    // Company-only routes
    if (path.startsWith("/company")) {
      if (!token || token.role !== "COMPANY") {
        return NextResponse.redirect(new URL("/login", req.url));
      }
      if (token.status !== "APPROVED") {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }

    // Blocked/rejected users can't reach protected pages at all
    if (token && (token.status === "BLOCKED" || token.status === "REJECTED")) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // "/" is public: logged-out visitors see the homepage. Every other matched route needs a login.
      authorized: ({ token, req }) => req.nextUrl.pathname === "/" || !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/admin/:path*",
    "/company/:path*",
    "/profile/:path*",
    "/my-applications/:path*",
  ],
};
