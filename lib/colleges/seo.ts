// Search-engine data for the college pages (JSON-LD, breadcrumbs and the plain-language summary).
// Built only from VERIFIED colleges and courses (CollegeView), and only from facts the page shows.
// The address and the official website come from basic_info_source_url, so they are left out when that
// source is empty. Fees only when the course has a fee and its fee source. Never ratings, rankings or reviews.
import { absoluteUrl } from "@/lib/site";
import { orgRef, type Crumb, type JsonLdNode } from "@/lib/structured-data";
import { formatDate } from "@/lib/abroad/format";
import { place, sourceName } from "./format";
import { isPunjabRate, PUNJAB_FEE_TAG } from "./regulated-fee";
import type { CollegeView, CourseView, SourceRef } from "./types";

export type { Crumb };

export const collegesPath = "/colleges";
export const collegePath = (slug: string) => `/colleges/${slug}`;
/** The college list filtered to one state (the finder reads ?state=) */
export const statePath = (state: string) => `/colleges?state=${encodeURIComponent(state)}`;

/** Colleges > State > College (State only when known) */
export function collegeCrumbs(c: CollegeView): Crumb[] {
  return [
    { name: "Colleges", path: collegesPath },
    ...(c.state ? [{ name: c.state, path: statePath(c.state) }] : []),
    { name: c.name, path: collegePath(c.slug) },
  ];
}

const collegeId = (c: CollegeView) => `${absoluteUrl(collegePath(c.slug))}#college`;

/** The college: name, address and official website (as url and sameAs), all from its basic-info source */
export function collegeJsonLd(c: CollegeView): JsonLdNode {
  const page = absoluteUrl(collegePath(c.slug));
  const sourced = !!c.src.basic; // address and website are basic-info facts
  const address =
    sourced && (c.fullAddress || c.city || c.state || c.pincode)
      ? {
          "@type": "PostalAddress",
          ...(c.fullAddress ? { streetAddress: c.fullAddress } : {}),
          ...(c.city ? { addressLocality: c.city } : {}),
          ...(c.state ? { addressRegion: c.state } : {}),
          ...(c.pincode ? { postalCode: c.pincode } : {}),
          addressCountry: "IN",
        }
      : null;
  const website = sourced && c.officialWebsite ? c.officialWebsite : null;
  return {
    "@type": "CollegeOrUniversity",
    "@id": collegeId(c),
    name: c.name,
    ...(c.shortName && c.shortName !== c.name ? { alternateName: c.shortName } : {}),
    // The official site is the college's own url; our page is where it is described
    ...(website ? { url: website, sameAs: [website] } : {}),
    mainEntityOfPage: page,
    ...(c.src.basic && c.establishedYear ? { foundingDate: String(c.establishedYear) } : {}),
    ...(address ? { address } : {}),
  };
}

/** "P4Y" / "P2Y6M" from a duration in years (shown on the page as "4 years") */
function isoYears(y: number) {
  const whole = Math.floor(y);
  const months = Math.round((y - whole) * 12);
  const body = `${whole ? `${whole}Y` : ""}${months ? `${months}M` : ""}`;
  return body ? `P${body}` : null;
}

/** Fees exactly as the page shows them (per year / per semester / total), only with a fee source */
function feeOffers(k: CourseView) {
  if (!k.src.fee) return [];
  const punjab = isPunjabRate(k);
  const year = `${k.feeYear ? `, ${k.feeYear}` : ""}${punjab ? `, ${PUNJAB_FEE_TAG}` : ""}`;
  const list: [number | null, string][] = [
    [k.feePerYearInr, punjab ? "Tuition per year" : "Fee per year"],
    [k.feePerSemesterInr, k.feePerYearInr ? "Fee per semester" : "Fee per semester (1st year)"],
    [k.totalFeeInr, "Total fee for the course"],
  ];
  return list
    .filter(([amount]) => !!amount)
    .map(([amount, label]) => ({ "@type": "Offer", category: `${label}${year}`, price: amount, priceCurrency: "INR" }));
}

/** The course's description, from the facts its row shows (specialisation, level, duration, mode, exams) */
function courseDescription(k: CourseView, c: CollegeView) {
  const parts = [
    `${k.name}${k.specialization ? ` (${k.specialization})` : ""} at ${c.name}`,
    k.level,
    k.durationYears ? `${k.durationYears} ${k.durationYears === 1 ? "year" : "years"}` : null,
    k.mode,
    k.entranceExams.length ? `entrance: ${k.entranceExams.join(", ")}` : null,
  ];
  return parts.filter(Boolean).join(" · ");
}

/** The VERIFIED courses as an ItemList of Course items (no credential: we don't store one) */
export function coursesJsonLd(c: CollegeView): JsonLdNode | null {
  if (c.courses.length === 0) return null;
  return {
    "@type": "ItemList",
    name: `Courses at ${c.name}`,
    numberOfItems: c.courses.length,
    itemListElement: c.courses.map((k, i) => {
      const offers = feeOffers(k);
      const duration = k.durationYears ? isoYears(k.durationYears) : null;
      return {
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Course",
          name: k.specialization ? `${k.name} (${k.specialization})` : k.name,
          description: courseDescription(k, c),
          provider: { "@type": "CollegeOrUniversity", "@id": collegeId(c), name: c.name },
          ...(k.eligibility ? { coursePrerequisites: k.eligibility } : {}),
          ...(duration ? { timeRequired: duration } : {}),
          ...(offers.length ? { offers } : {}),
        },
      };
    }),
  };
}

/** The page about the college: a WebPage about the college, by UrNextMove */
export function collegePageNode(c: CollegeView, description: string, checked: string | null): JsonLdNode {
  const url = absoluteUrl(collegePath(c.slug));
  return {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: c.name,
    description,
    inLanguage: "en-IN",
    about: { "@id": collegeId(c) },
    publisher: orgRef(),
    ...(checked ? { dateModified: checked } : {}),
  };
}

/** The latest "checked" date of any fact on the page (YYYY-MM-DD), or null */
export function lastChecked(c: CollegeView): string | null {
  const refs: (SourceRef | null)[] = [
    ...Object.values(c.src),
    ...c.courses.flatMap((k) => Object.values(k.src)),
  ];
  const dates = refs.map((r) => r?.checked).filter((d): d is string => !!d);
  return dates.length ? dates.sort().at(-1)! : null;
}

const article = (word: string) => (/^[aeiou]/i.test(word) ? "an" : "a");

/** "a government institution", "a state university", "a deemed-to-be university", "a private institution" */
function kindOf(type: string) {
  const t = type.trim().toLowerCase();
  const phrase = t === "deemed" ? "deemed-to-be university" : /universit|college|institut/.test(t) ? t : `${t} institution`;
  return `${article(phrase)} ${phrase}`;
}

const andList = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * The key facts in one or two plain sentences, from the same VERIFIED fields the page shows, e.g.
 * "NIT Jalandhar is a government institution in Jalandhar, Punjab, established in 1987. It is approved by
 * AICTE and has NAAC grade A++."
 */
export function collegeSummary(c: CollegeView): string {
  const where = place(c);
  let first = c.name;
  if (c.type) first += ` is ${kindOf(c.type)}${where ? ` in ${where}` : ""}`;
  else if (where) first += ` is in ${where}`;
  else first += " is listed here";
  if (c.establishedYear) first += `, established in ${c.establishedYear}`;
  first += ".";
  const facts = [
    c.approvedBy.length ? `is approved by ${andList(c.approvedBy)}` : null,
    c.naacGrade ? `has NAAC grade ${c.naacGrade}` : null,
  ].filter((x): x is string => !!x);
  const courses = c.courses.length
    ? ` We list ${c.courses.length} checked ${c.courses.length === 1 ? "course" : "courses"} with eligibility, entrance exams and fees.`
    : "";
  return `${first}${facts.length ? ` It ${andList(facts)}.` : ""}${courses}`;
}

/** The source for the summary line: the basic-info source, or else the first source the page has */
export function summarySource(c: CollegeView): { url: string; name: string; checked: string | null } | null {
  const ref = c.src.basic ?? c.src.approval ?? c.src.naac ?? null;
  if (!ref) return null;
  return { url: ref.url, name: sourceName(ref.url, c), checked: ref.checked ? formatDate(ref.checked) : null };
}
