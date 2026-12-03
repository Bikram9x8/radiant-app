// Public address of the site, for canonical URLs, Open Graph, JSON-LD and the sitemap.
// Set NEXT_PUBLIC_SITE_URL (e.g. https://www.example.in) in Vercel once the final domain is known.
// Without it, Vercel's own production domain is used (VERCEL_PROJECT_PRODUCTION_URL, set at build),
// and local builds fall back to localhost.
const fromEnv =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
  "http://localhost:3000";

export const SITE_URL = fromEnv.replace(/\/+$/, "");
export const SITE_NAME = "Radiant Educations";

/** Longest page title we use: search results cut titles off at about 65 characters */
export const MAX_TITLE = 65;

/** The first candidate title that fits in MAX_TITLE characters (the last one is cut if none fits) */
export function fitTitle(...candidates: string[]) {
  const ok = candidates.find((t) => t.length <= MAX_TITLE);
  if (ok) return ok;
  const last = candidates[candidates.length - 1];
  return last.slice(0, MAX_TITLE - 1).replace(/\s+\S*$/, "") + "…";
}

/** Longest meta description we use: search results cut descriptions off at about 160 characters */
export const MAX_DESCRIPTION = 160;

/** The first candidate description that fits in MAX_DESCRIPTION characters (the last one is cut if none fits) */
export function fitDescription(...candidates: string[]) {
  const ok = candidates.find((t) => t.length <= MAX_DESCRIPTION);
  if (ok) return ok;
  const last = candidates[candidates.length - 1];
  return last.slice(0, MAX_DESCRIPTION - 1).replace(/\s+\S*$/, "") + "…";
}

/**
 * Title, description, canonical and Open Graph for an indexable page, in one place.
 * image: the section's generated Open Graph picture (an opengraph-image.tsx route). It is named here because
 * a page that sets openGraph replaces the one it would inherit; an opengraph-image file in the page's own
 * folder still takes precedence.
 */
export function pageMeta({
  path,
  title,
  description,
  image = "/opengraph-image",
}: {
  path: string;
  title: string;
  description: string;
  image?: string;
}) {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website" as const,
      url,
      title,
      description,
      siteName: SITE_NAME,
      locale: "en_IN",
      images: [{ url: absoluteUrl(image), width: 1200, height: 630, type: "image/png" }],
    },
  };
}

/** Absolute URL for a path on this site, e.g. absoluteUrl("/blog") */
export function absoluteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
