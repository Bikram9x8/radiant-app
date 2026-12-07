// The B.Sc. Nursing page (/colleges/course/bsc-nursing): every VERIFIED college with a VERIFIED Nursing-stream
// course, the key facts, the admission routes and the FAQ. Pure functions (server and client). Every fact is
// taken from the stored courses and their sources; the few words below that are not in a database field come
// from the research notes behind those rows (data/nursing-research*.md) and are shown with the course's own
// exam source, so each one still links to the official page it came from.
import { feeLines, place, seatsLabel, sourceName } from "./format";
import { collegeChips, monogram } from "./card";
import type { CollegeView, CourseView, SourceRef } from "./types";

export const NURSING_PATH = "/colleges/course/bsc-nursing";
/** The course_id of B.Sc. Nursing in the sheet (the homepage finder links here when it is picked) */
export const NURSING_COURSE_ID = "bsc-nursing";
export const NURSING_TITLE = "B.Sc. Nursing colleges in Punjab & Chandigarh";

/** A Nursing-stream course (B.Sc. Nursing, B.Sc. (Hons.) Nursing) */
export const isNursing = (k: Pick<CourseView, "stream">) => k.stream === "Nursing";

/** The college has at least one verified nursing course (for the "See all" link on its page) */
export const hasNursing = (c: Pick<CollegeView, "courses">) => c.courses.some(isNursing);

/** Admission for girls / women only, as the eligibility text states it ("Girls only." / "Female candidates only.") */
export const girlsOnly = (k: Pick<CourseView, "eligibility">) => /^(girls only|female candidates only)\b/i.test(k.eligibility ?? "");

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** The BFUHS admission site: courses whose exam list comes from it admit through PPMET */
const isBfuhs = (src: SourceRef | null) => !!src && /(^|\.)bfuhs(online)?\.ac\.in$/.test(hostOf(src.url));

/** "BFUHS PPMET-2026 prospectus (PDF)" for the BFUHS site, otherwise the usual source name */
export function nursingSourceName(src: SourceRef, c: Pick<CollegeView, "name" | "shortName" | "officialWebsite">) {
  return isBfuhs(src) ? "BFUHS PPMET-2026 prospectus (PDF)" : sourceName(src.url, c);
}

// Exam names in the template's Lists sheet that are not an exam of their own
const NOT_AN_EXAM = /^(own university test|none|merit\b)/i;

const PPMET = "BFUHS PPMET-2026 and BFUHS counselling";
const OWN_TEST = "The college's own entrance test";

// What "Own university test" means where the college's own page (the course's exam source) says more.
// From data/nursing-research.md, each quoted from that same page:
//  - DMC: its 2026-27 prospectus admits through PPMET-2026 ("ELIGIBILITY FOR PPMET-2026 …")
//  - Chitkara: its course page lists "Written Test | Personal Interview"
const OWN_PAGE_ROUTE: Record<string, string> = {
  "dmc-ludhiana-nursing": PPMET,
  "chitkara-university-punjab": "Written test and personal interview",
};

export type RouteCollege = { slug: string; name: string; src: SourceRef | null; srcName: string | null };
export type AdmissionRoute = { label: string; colleges: RouteCollege[] };

/** How one course admits: a named exam from its entrance data, PPMET (BFUHS source), or the college's own test */
function routeOf(c: CollegeView, k: CourseView): string {
  const named = k.entranceExams.filter((e) => !NOT_AN_EXAM.test(e));
  if (named.length) return named.join(", ");
  if (isBfuhs(k.src.exams)) return PPMET;
  return OWN_PAGE_ROUTE[c.slug] ?? OWN_TEST;
}

/** One row per nursing course: the college and its course */
export type NursingRow = { college: CollegeView; course: CourseView };

export function nursingRows(colleges: CollegeView[]): NursingRow[] {
  return colleges.flatMap((college) => college.courses.filter(isNursing).map((course) => ({ college, course })));
}

/** Admission routes, the most-used first; each college with the page its exam list comes from */
export function admissionRoutes(rows: NursingRow[]): AdmissionRoute[] {
  const map = new Map<string, RouteCollege[]>();
  for (const { college: c, course: k } of rows) {
    const label = routeOf(c, k);
    const list = map.get(label) ?? [];
    if (!list.some((x) => x.slug === c.slug))
      list.push({ slug: c.slug, name: c.name, src: k.src.exams, srcName: k.src.exams ? nursingSourceName(k.src.exams, c) : null });
    map.set(label, list);
  }
  return [...map.entries()]
    .map(([label, colleges]) => ({ label, colleges }))
    .sort((a, b) => b.colleges.length - a.colleges.length || a.label.localeCompare(b.label));
}

/** The text most PPMET courses share (the Punjab rule), without a "Girls only." prefix, with its source */
function punjabEligibility(rows: NursingRow[]): { text: string; src: SourceRef; srcName: string } | null {
  const counts = new Map<string, { n: number; row: NursingRow }>();
  for (const row of rows) {
    const k = row.course;
    if (!k.eligibility || !k.src.eligibility || !isBfuhs(k.src.eligibility)) continue;
    const text = k.eligibility.replace(/^(girls only|female candidates only)\.\s*/i, "").trim();
    const hit = counts.get(text);
    counts.set(text, { n: (hit?.n ?? 0) + 1, row: hit?.row ?? row });
  }
  const best = [...counts.entries()].sort((a, b) => b[1].n - a[1].n)[0];
  if (!best) return null;
  const { row } = best[1];
  const src = row.course.src.eligibility!;
  return { text: best[0], src, srcName: nursingSourceName(src, row.college) };
}

// College names can contain commas ("…, Ludhiana"), so names are listed with semicolons (as on the exam pages)
const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join("; ")} and ${xs.at(-1)}`);

export type NursingFacts = {
  colleges: number;
  courses: number;
  /** "4 years" when every course has the same duration, else null */
  duration: string | null;
  eligibility: { text: string; src: SourceRef; srcName: string } | null;
  routes: AdmissionRoute[];
  /** Courses that show a published fee */
  withFee: number;
  girls: string[];
  /** The latest date any eligibility or exam fact here was checked (YYYY-MM-DD) */
  checked: string | null;
};

export function nursingFacts(rows: NursingRow[]): NursingFacts {
  const durations = [...new Set(rows.map((r) => r.course.durationYears))];
  const dates = rows
    .flatMap((r) => [r.course.src.eligibility?.checked, r.course.src.exams?.checked])
    .filter((d): d is string => !!d)
    .sort();
  return {
    colleges: new Set(rows.map((r) => r.college.slug)).size,
    courses: rows.length,
    duration: durations.length === 1 && durations[0] ? `${durations[0]} ${durations[0] === 1 ? "year" : "years"}` : null,
    eligibility: punjabEligibility(rows),
    routes: admissionRoutes(rows),
    withFee: rows.filter((r) => feeLines(r.course).length > 0).length,
    girls: [...new Set(rows.filter((r) => girlsOnly(r.course)).map((r) => r.college.name))],
    checked: dates.at(-1) ?? null,
  };
}

/** What the list card shows (the /search college card, plus the filters' values) */
export type NursingHit = {
  slug: string;
  name: string;
  place: string;
  courses: string[];
  monogram: string;
  chips: string[];
  type: string | null;
  district: string | null;
  girls: boolean;
};

export function nursingHits(rows: NursingRow[]): NursingHit[] {
  const bySlug = new Map<string, NursingRow[]>();
  for (const r of rows) bySlug.set(r.college.slug, [...(bySlug.get(r.college.slug) ?? []), r]);
  return [...bySlug.values()].map((list) => {
    const c = list[0].college;
    const ks = list.map((r) => r.course);
    const girls = ks.some(girlsOnly);
    // The /search chips without the course count (this page is about one course), then seats when stored
    const seats = ks.map((k) => seatsLabel(k.seats)).filter((x): x is string => !!x);
    const chips = [...collegeChips(c).filter((x) => !/^\d+ courses?$/.test(x)), ...seats, ...(girls ? ["Girls only"] : [])];
    return {
      slug: c.slug,
      name: c.name,
      place: place(c),
      courses: ks.map((k) => k.name),
      monogram: monogram(c),
      chips,
      type: c.type?.trim() || null,
      district: c.district?.trim() || null,
      girls,
    };
  });
}

/** 3-5 questions, each answered only from the facts above (the same words the page shows) */
export function nursingFaq(f: NursingFacts): { q: string; a: string }[] {
  const out: { q: string; a: string }[] = [];
  if (f.duration) out.push({ q: "How long is the B.Sc. Nursing course?", a: `${f.duration} at all ${f.colleges} colleges listed on this page.` });
  if (f.eligibility)
    out.push({
      q: "What is the eligibility for B.Sc. Nursing in Punjab?",
      a: `${f.eligibility.text} (as printed in the BFUHS PPMET-2026 prospectus). Colleges with their own test publish their own rules: check the college page.`,
    });
  if (f.routes.length) {
    const parts = f.routes.map((r) =>
      r.colleges.length > 3 ? `${r.label}: ${r.colleges.length} colleges` : `${r.label}: ${andList(r.colleges.map((x) => x.name))}`,
    );
    out.push({ q: "How do I get admission to B.Sc. Nursing in Punjab and Chandigarh?", a: `${parts.join(". ")}.` });
  }
  out.push({
    q: "What is the B.Sc. Nursing fee?",
    a: `Punjab's fee notification for the 2026 session is not out yet (the BFUHS PPMET-2026 prospectus prints only the provisional 2025 fees), so most fees here show "Not available yet". ${f.withFee} of ${f.courses} courses show a published fee.`,
  });
  if (f.girls.length)
    out.push({ q: "Which B.Sc. Nursing colleges admit girls only?", a: `${andList(f.girls)}, as their eligibility states.` });
  return out.slice(0, 5);
}
