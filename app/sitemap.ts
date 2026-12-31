import type { MetadataRoute } from "next";
import { allPosts } from "@/lib/blog";
import { verifiedCountries, verifiedExams, verifiedScholarships } from "@/lib/abroad";
import { SHOW_ABROAD, SHOW_COLLEGES, SHOW_SCHOOL, SHOW_UPDATES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { absoluteUrl, SITE_URL } from "@/lib/site";

type Entry = MetadataRoute.Sitemap[number];

// Every entry must have an absolute <loc> on this site. A missing or bad slug (empty, "undefined",
// "null") fails the build instead of publishing an empty <url></url>. Duplicates fail too.
function validLoc(url: unknown) {
  if (typeof url !== "string" || !url.startsWith(`${SITE_URL}/`)) return false;
  const path = url.slice(SITE_URL.length);
  if (path === "/") return true;
  return path
    .slice(1)
    .split("/")
    .every((seg) => seg !== "" && seg !== "undefined" && seg !== "null");
}

function checkSitemap(entries: Entry[]): Entry[] {
  const bad = entries.filter((e) => !validLoc(e?.url));
  if (bad.length) throw new Error(`sitemap: entries without a valid <loc>: ${JSON.stringify(bad)}`);
  const urls = entries.map((e) => e.url);
  const dup = urls.find((u, i) => urls.indexOf(u) !== i);
  if (dup) throw new Error(`sitemap: duplicate <loc> ${dup}`);
  return entries;
}

// Built on each request, so a newly verified college or update is listed at once without a deploy (the
// hourly rebuild it had before never ran on Vercel: the build-time copy stayed live until the next deploy)
export const dynamic = "force-dynamic";

/** The latest of some YYYY-MM-DD dates, or undefined (then the entry gets no <lastmod>) */
const latest = (dates: (string | null | undefined)[]) =>
  dates.filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}/.test(d)).sort().at(-1)?.slice(0, 10);

/** Every lastChecked date inside a Study Abroad item (its facts are nested at any depth) */
function abroadDates(item: unknown): string[] {
  if (!item || typeof item !== "object") return [];
  if (Array.isArray(item)) return item.flatMap(abroadDates);
  const o = item as Record<string, unknown>;
  return [...(typeof o.lastChecked === "string" ? [o.lastChecked] : []), ...Object.values(o).flatMap(abroadDates)];
}

// Colleges, college pages and exam pages (only called while SHOW_COLLEGES is on). Compare pages are
// combinations (noindex), so they are never listed. <lastmod> is the latest date a fact on the page
// was checked against its official source.
async function collegeEntries(page: (path: string, lastModified?: string) => Entry): Promise<Entry[]> {
  const { verifiedColleges } = await import("@/lib/colleges/data");
  const { collegesForExam, examPath, examsInUse } = await import("@/lib/colleges/exams");
  const { lastChecked } = await import("@/lib/colleges/seo");
  const { NURSING_PATH, nursingFacts, nursingRows } = await import("@/lib/colleges/nursing");
  const list = await verifiedColleges();
  const all = latest(list.map(lastChecked));
  // The B.Sc. Nursing page, while a verified college has a nursing course (it is a 404 otherwise)
  const nursing = nursingRows(list);
  return [
    page("/colleges", all),
    ...(nursing.length ? [page(NURSING_PATH, latest([nursingFacts(nursing).checked]))] : []),
    // The Exams hub is built from the colleges' entrance exams, so it is listed with them
    page("/exams", all),
    ...list.map((c) => page(`/colleges/${c.slug}`, latest([lastChecked(c)]))),
    ...examsInUse(list).map((e) =>
      page(
        examPath(e.slug),
        latest(collegesForExam(list, e.slug)?.list.flatMap((x) => x.courses.map((k) => k.src.exams?.checked)) ?? []),
      ),
    ),
  ];
}

// Latest updates: the newest "checked" date of the items /updates shows (only while SHOW_UPDATES is on)
async function updatesEntry(page: (path: string, lastModified?: string) => Entry): Promise<Entry[]> {
  const { openUpdates } = await import("@/lib/updates/data");
  return [page("/updates", latest((await openUpdates()).map((x) => x.checked)))];
}

// sitemap.xml: public pages only. Pages behind a switch are listed only while it is on
// (Study Abroad while SHOW_ABROAD is on; School pages never while SHOW_SCHOOL is off;
// Colleges, the Exams hub, each VERIFIED college page and the exam pages only while SHOW_COLLEGES is on;
// /updates only while SHOW_UPDATES is on). The career test intro is listed only while it is on. <lastmod> is a real checked/updated date, never the build time; pages without
// one (the homepage, practice tests, contact) have no <lastmod>.
// About 30 URLs today: split into a sitemap index (generateSitemaps) once it nears 1,000.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const page = (path: string, lastModified?: string): Entry => ({
    url: absoluteUrl(path),
    ...(lastModified ? { lastModified } : {}),
  });

  const posts = allPosts();

  // Colleges: the database is read only while the switch is on (imported here, so an "off" build never
  // loads it). Read on each request like the rest of this file; draft colleges are never listed.
  // Exam pages (/colleges/exam/...) are listed for each exam a verified course accepts.
  const colleges = SHOW_COLLEGES ? await collegeEntries(page) : [];
  const updates = SHOW_UPDATES ? await updatesEntry(page) : [];
  const countries = verifiedCountries();
  const exams = verifiedExams();
  const scholarships = verifiedScholarships();

  return checkSitemap([
    page("/"),
    page("/opportunities"),
    // The tests hub and the career test intro (public; the other tests need a login, so they are not listed)
    page("/tests"),
    ...(SHOW_CAREER_TEST ? [page("/career-test")] : []),
    ...(SHOW_SCHOOL ? [page("/school")] : []),
    ...(SHOW_ABROAD
      ? [
          page("/abroad", latest(abroadDates([countries, exams, scholarships]))),
          ...countries.map((c) => page(`/abroad/${c.slug}`, latest(abroadDates(c)))),
          ...exams.map((e) => page(`/abroad/exams/${e.slug}`, latest(abroadDates(e)))),
          page("/abroad/scholarships", latest(abroadDates(scholarships))),
        ]
      : []),
    ...colleges,
    ...updates,
    page("/contact"),
    page("/blog", posts[0]?.updated),
    ...posts.map((p) => page(`/blog/${p.slug}`, p.updated)),
  ]);
}
