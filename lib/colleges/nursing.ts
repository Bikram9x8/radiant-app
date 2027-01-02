// The B.Sc. Nursing page (/colleges/course/bsc-nursing): every VERIFIED college with a VERIFIED Nursing-stream
// course (Punjab, Haryana, Delhi, Chandigarh), the key facts, the admission routes and the FAQ. Pure functions (server and client). Every fact is
// taken from the stored courses and their sources; the few words below that are not in a database field come
// from the research notes behind those rows (data/nursing-research*.md) and are shown with the course's own
// exam source, so each one still links to the official page it came from.
import { feeLines, inr, place, seatsLabel, sourceName } from "./format";
import { collegeChips, monogram } from "./card";
import { rateSourceName, stateRate, stateRatesOf, type StateRate } from "./regulated-fee";
import type { CollegeView, CourseView, SourceRef } from "./types";

export const NURSING_PATH = "/colleges/course/bsc-nursing";
/** The course_id of B.Sc. Nursing in the sheet (the homepage finder links here when it is picked) */
export const NURSING_COURSE_ID = "bsc-nursing";

// States in the order the page names them; any other state follows, A to Z
const STATE_ORDER = ["Punjab", "Haryana", "Delhi", "Chandigarh"];
const stateRank = (st: string) => {
  const i = STATE_ORDER.indexOf(st);
  return i < 0 ? STATE_ORDER.length : i;
};

/** The states the listed colleges are in ("Punjab", "Chandigarh", ...), in the page's order */
export function nursingStates(rows: NursingRow[]): string[] {
  const set = new Set(rows.map((r) => r.college.state?.trim()).filter((x): x is string => !!x));
  return [...set].sort((a, b) => stateRank(a) - stateRank(b) || a.localeCompare(b));
}

/** "Punjab & Chandigarh" / "Punjab, Haryana, Delhi & Chandigarh" (joiner "and" for sentences) */
export function nursingPlaces(states: string[], joiner: "&" | "and" = "&"): string {
  if (states.length < 2) return states.join("");
  return `${states.slice(0, -1).join(", ")} ${joiner} ${states.at(-1)}`;
}

/** The page title: names only the states that have a listed college (so it never promises an empty state) */
export function nursingTitle(states: string[]): string {
  return states.length ? `B.Sc. Nursing colleges in ${nursingPlaces(states)}` : "B.Sc. Nursing colleges";
}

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
/** Pt. B.D. Sharma UHS Rohtak (Haryana): its site and its CET counselling portal */
const isUhsr = (src: SourceRef | null) => !!src && /(^|\.)(uhsr\.ac\.in|uhsrcetadmissions\.in)$/.test(hostOf(src.url));
/** GGSIPU (Delhi) */
const isIpu = (src: SourceRef | null) => !!src && /(^|\.)ipu\.ac\.in$/.test(hostOf(src.url));

// The official pages behind the Haryana and Delhi routes, for courses that have no exam source of their own yet
//  - UHSR: the CET-2026 counselling FAQ: "ONLINE APPLICATION FORM FOR ADMISSION TO UG Courses (B.Sc. Nursing /
//    BPT / Allied and Healthcare Courses)", "The Candidate declared eligible in CET-2026 can participate in
//    Counselling process"
//  - GGSIPU: admission brochure 2026, chapter 1: B.Sc. (Hons) Nursing (code 115), "National Level Test-NEET UG
//    2026", then "CET"
//  - GGSIPU round 1 seat notice 2026-27: all seats at Dr. RML Hospital's college are counselled by the MCC (DGHS)
const UHSR_FAQ: SourceRef = { url: "https://uhsrcetadmissions.in/Images/FAQ_2026.pdf", checked: "2026-12-12" };
const IPU_BROCHURE: SourceRef = { url: "https://www.ipu.ac.in/adm2026/adm2026br/br280126ugprg/ch01.pdf", checked: "2026-12-12" };
const IPU_SEATS: SourceRef = { url: "https://www.ipu.ac.in/Pubinfo2026/nt310820261052.pdf", checked: "2026-12-12" };

/** A clear name for the admission bodies' pages, otherwise the usual source name */
export function nursingSourceName(src: SourceRef, c: Pick<CollegeView, "name" | "shortName" | "officialWebsite">) {
  const rateName = rateSourceName(src.url);
  if (rateName) return rateName;
  if (isBfuhs(src)) return "BFUHS PPMET-2026 prospectus (PDF)";
  if (src.url === UHSR_FAQ.url) return "UHSR CET-2026 counselling FAQ (PDF)";
  if (src.url === IPU_BROCHURE.url) return "GGSIPU admission brochure 2026, chapter 1 (PDF)";
  if (src.url === IPU_SEATS.url) return "GGSIPU B.Sc. Nursing seat notice 2026-27 (PDF)";
  return sourceName(src.url, c);
}

// Exam names in the template's Lists sheet that are not an exam of their own
const NOT_AN_EXAM = /^(own university test|none|merit\b)/i;

const PPMET = "BFUHS PPMET-2026 and BFUHS counselling";
const OWN_TEST = "The college's own entrance test";
const UHSR_CET = "UHSR CET-2026 and UHSR online counselling";
const IPU_ROUTE = "NEET-UG 2026 (then GGSIPU CET for seats left) and GGSIPU counselling";
const MCC_ROUTE = "NEET-UG 2026 and MCC (DGHS) counselling";
// A Delhi college outside GGSIPU's seat notice (Delhi University, Jamia, AIIMS, ...): not guessed
const NOT_CONFIRMED = "Not confirmed yet: check the college's own page";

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

// Colleges whose route is set by an admission body's page rather than their own (GGSIPU seat notice)
const BODY_ROUTE: Record<string, { label: string; src: SourceRef }> = {
  "college-of-nursing-dr-ram-manohar-lohia-hospital-new-delhi": { label: MCC_ROUTE, src: IPU_SEATS },
};

type Route = { label: string; src: SourceRef | null };

/**
 * How one course admits, with the page that says so:
 *  1. a named exam from its entrance data, or the admission body its exam source belongs to
 *     (BFUHS: PPMET; UHSR: CET; GGSIPU: NEET-UG then CET)
 *  2. with no exam source of its own: Haryana courses admit through the UHSR CET, and Delhi courses on GGSIPU's
 *     seat notice through GGSIPU (each with that official page); any other Delhi course is "not confirmed yet"
 *  3. otherwise (Punjab, Chandigarh) the college's own page, or its own test, as before
 */
function routeOf(c: CollegeView, k: CourseView): Route {
  const own = k.src.exams;
  const named = k.entranceExams.filter((e) => !NOT_AN_EXAM.test(e));
  if (named.length) return { label: named.join(", "), src: own };
  if (BODY_ROUTE[c.slug]) return BODY_ROUTE[c.slug];
  if (isBfuhs(own)) return { label: PPMET, src: own };
  if (isUhsr(own)) return { label: UHSR_CET, src: own };
  if (isIpu(own)) return { label: IPU_ROUTE, src: own };
  if (!own) {
    const st = c.state?.trim();
    if (st === "Haryana") return { label: UHSR_CET, src: UHSR_FAQ };
    if (st === "Delhi") return isIpu(k.src.course) ? { label: IPU_ROUTE, src: IPU_BROCHURE } : { label: NOT_CONFIRMED, src: null };
  }
  return { label: OWN_PAGE_ROUTE[c.slug] ?? OWN_TEST, src: own };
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
    const { label, src } = routeOf(c, k);
    const list = map.get(label) ?? [];
    if (!list.some((x) => x.slug === c.slug)) list.push({ slug: c.slug, name: c.name, src, srcName: src ? nursingSourceName(src, c) : null });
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
  /** The states the colleges are in, in the page's order */
  states: string[];
  colleges: number;
  courses: number;
  /** "4 years" when every course has the same duration, else null */
  duration: string | null;
  eligibility: { text: string; src: SourceRef; srcName: string } | null;
  routes: AdmissionRoute[];
  /** Courses that show a published fee */
  withFee: number;
  /** Each state government's tuition shown here: how many courses show it, its amounts by college type, its source */
  stateRates: { rate: StateRate; courses: number; amounts: string; src: SourceRef }[];
  /** Courses with no fee yet, state by state, in the page's order */
  noFee: { state: string; courses: number }[];
  girls: string[];
  /** The latest date any eligibility or exam fact here was checked (YYYY-MM-DD) */
  checked: string | null;
};

function stateRateFacts(rows: NursingRow[], rate: StateRate): NursingFacts["stateRates"][number] {
  const hits = rows.filter((r) => stateRate(r.course) === rate);
  const byType = new Map(hits.map((r) => [r.college.type?.trim().toLowerCase() || "other", r.course.feePerYearInr!]));
  const amounts = [...byType.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([t, fee]) => `${inr(fee)} a year at ${t} colleges`);
  const latest = hits.map((r) => r.course.src.fee!).sort((a, b) => (a.checked ?? "").localeCompare(b.checked ?? "")).at(-1)!;
  return { rate, courses: hits.length, amounts: andList(amounts), src: latest };
}

function noFeeByState(rows: NursingRow[]): NursingFacts["noFee"] {
  const none = rows.filter((r) => !feeLines(r.course).length);
  const count = (state: string | null) => none.filter((r) => (r.college.state?.trim() || null) === state).length;
  return [
    ...nursingStates(none).map((state) => ({ state, courses: count(state) })),
    ...(count(null) ? [{ state: "other places", courses: count(null) }] : []),
  ];
}

export function nursingFacts(rows: NursingRow[]): NursingFacts {
  const durations = [...new Set(rows.map((r) => r.course.durationYears))];
  const dates = rows
    .flatMap((r) => [r.course.src.eligibility?.checked, r.course.src.exams?.checked])
    .filter((d): d is string => !!d)
    .sort();
  return {
    states: nursingStates(rows),
    colleges: new Set(rows.map((r) => r.college.slug)).size,
    courses: rows.length,
    duration: durations.length === 1 && durations[0] ? `${durations[0]} ${durations[0] === 1 ? "year" : "years"}` : null,
    eligibility: punjabEligibility(rows),
    routes: admissionRoutes(rows),
    withFee: rows.filter((r) => feeLines(r.course).length > 0).length,
    stateRates: stateRatesOf(rows.map((r) => r.college)).map((rate) => stateRateFacts(rows, rate)),
    noFee: noFeeByState(rows),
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
  state: string | null;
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
      state: c.state?.trim() || null,
      girls,
    };
  });
}

/** The fees in plain words once state government rates are stored: whose rate, for which seats, and the rest */
function stateRateText(f: NursingFacts): string {
  const own = f.withFee - f.stateRates.reduce((n, r) => n + r.courses, 0);
  const none = f.courses - f.withFee;
  // These two counts cover every state on the page, so they say so: the sentence before them is about one state
  const rest = [
    own ? `${own} other ${own === 1 ? "course shows a fee its college publishes" : "courses show a fee their college publishes"}` : "",
    none ? `${none} ${own ? "" : none === 1 ? "course " : "courses "}${none === 1 ? "says" : "say"} “Not available yet”` : "",
  ].filter(Boolean);
  const split = none && f.states.length > 1 ? ` (${nursingPlaces(f.noFee.map((x) => `${x.courses} in ${x.state}`), "and")})` : "";
  return [
    ...f.stateRates.flatMap((r) => [
      r.rate.about(r.amounts),
      `${r.courses} ${r.rate.state} ${r.courses === 1 ? "course shows" : "courses show"} this rate.`,
    ]),
    rest.length ? `${f.states.length > 1 ? "Across all the states on this page" : "On this page"}, ${rest.join(" and ")}${split}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** The fees line: Punjab's notification status (BFUHS prospectus) where Punjab colleges are listed, and the count */
export function nursingFeeText(f: NursingFacts): string {
  if (f.stateRates.length) return stateRateText(f);
  const count = `${f.withFee} of ${f.courses} courses show a published fee`;
  return f.states.includes("Punjab")
    ? `Punjab's fee notification for the 2026 session is not out yet: the BFUHS PPMET-2026 prospectus prints only the provisional 2025 fees. So most fees here show “Not available yet” (${count}).`
    : `Fees show only where an official page publishes them for the 2026 session, so most show “Not available yet” (${count}).`;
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
    const where = f.states.length ? ` in ${nursingPlaces(f.states, "and")}` : "";
    out.push({ q: `How do I get admission to B.Sc. Nursing${where}?`, a: `${parts.join(". ")}.` });
  }
  out.push({
    q: "What is the B.Sc. Nursing fee?",
    a: f.stateRates.length
      ? stateRateText(f)
      : f.states.includes("Punjab")
      ? `Punjab's fee notification for the 2026 session is not out yet (the BFUHS PPMET-2026 prospectus prints only the provisional 2025 fees), so most fees here show "Not available yet". ${f.withFee} of ${f.courses} courses show a published fee.`
      : `Fees show only where an official page publishes them for the 2026 session, so most show "Not available yet". ${f.withFee} of ${f.courses} courses show a published fee.`,
  });
  if (f.girls.length)
    out.push({ q: "Which B.Sc. Nursing colleges admit girls only?", a: `${andList(f.girls)}, as their eligibility states.` });
  return out.slice(0, 5);
}
