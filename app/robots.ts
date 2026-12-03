import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

// Private pages (accounts, admin, the API, login and the career test's questions and result) are not
// for crawlers; they need a login anyway. Everything else may be read.
const PRIVATE = [
  "/dashboard",
  "/admin",
  "/api/",
  "/login",
  "/signup",
  "/profile",
  "/my-applications",
  "/company",
  "/career-test/take",
  "/career-test/result",
];

// Search engines and AI answer engines are welcome to read and cite the public pages (they are named
// so it is clear they are allowed, with the same private pages kept out). Google-Extended is the
// switch for Google's AI models; it doesn't crawl by itself.
const NAMED = [
  "Googlebot",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: NAMED, allow: "/", disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
