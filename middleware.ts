import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { SHOW_CLASS_TESTS, SHOW_PERSONALITY, SHOW_STREAM_SELECTOR, SHOW_STUDY_HABITS } from "@/lib/tests/switches";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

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
      // The homepage is not matched: logged-in and logged-out visitors get the same cached page. The career
      // test needs a login only while it is switched on (switched off, its pages are a 404 for everyone).
      // Every other matched route needs a login.
      authorized: ({ token, req }) => {
        const path = req.nextUrl.pathname;
        if (path === "/career-test" || path.startsWith("/career-test/")) return !SHOW_CAREER_TEST || !!token;
        // The stream selector, the personality test and the study habits test, the same way (the /tests hub itself is public and not matched)
        if (path === "/tests/stream-selector" || path.startsWith("/tests/stream-selector/")) return !SHOW_STREAM_SELECTOR || !!token;
        if (path === "/tests/personality" || path.startsWith("/tests/personality/")) return !SHOW_PERSONALITY || !!token;
        if (path === "/tests/study-habits" || path.startsWith("/tests/study-habits/")) return !SHOW_STUDY_HABITS || !!token;
        // The class personality pages (/tests/class/<band>/personality…) the same way; the class page itself is public
        if (/^\/tests\/class\/[^/]+\/personality(\/|$)/.test(path)) return !SHOW_CLASS_TESTS || !!token;
        return !!token;
      },
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/company/:path*",
    "/profile/:path*",
    "/my-applications/:path*",
    "/career-test",
    "/career-test/:path*",
    "/tests/stream-selector",
    "/tests/stream-selector/:path*",
    "/tests/personality",
    "/tests/personality/:path*",
    "/tests/study-habits",
    "/tests/study-habits/:path*",
    "/tests/class/:band/personality",
    "/tests/class/:band/personality/:path*",
  ],
};
