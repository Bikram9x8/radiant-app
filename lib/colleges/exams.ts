// Entrance exams: URL slugs for the exam names in the template's Lists sheet ("Exams" column),
// and which VERIFIED colleges and courses accept each one. Pure functions (server and client).
// "Own university test", "Merit (Class 12 marks)" and "None" are not exams with their own page:
// they have no slug and are shown as plain text.
import type { CollegeView, CourseView } from "./types";

const SLUGS: Record<string, string> = {
  "JEE Main": "jee-main",
  "JEE Advanced": "jee-advanced",
  "NEET UG": "neet-ug",
  "CUET UG": "cuet-ug",
  "CUET PG": "cuet-pg",
  CAT: "cat",
  MAT: "mat",
  CMAT: "cmat",
  XAT: "xat",
  CLAT: "clat",
  GATE: "gate",
  NATA: "nata",
};

// What each exam is for, in a few plain words (general knowledge, no dates, fees or numbers)
const PURPOSE: Record<string, string> = {
  "jee-main": "Engineering: B.Tech and B.E., after Class 12",
  "jee-advanced": "B.Tech at the IITs, after JEE Main",
  "neet-ug": "Medical courses such as MBBS and BDS, after Class 12",
  "cuet-ug": "UG courses at central and other universities, after Class 12",
  "cuet-pg": "PG courses at central and other universities, after graduation",
  cat: "MBA and other management courses, after graduation",
  mat: "MBA and other management courses, after graduation",
  cmat: "MBA and other management courses, after graduation",
  xat: "MBA and other management courses, after graduation",
  clat: "Law at the National Law Universities",
  gate: "M.Tech and other PG engineering courses",
  nata: "Architecture: B.Arch, after Class 12",
};

/** What the exam is for, or null */
export const examPurpose = (slug: string): string | null => PURPOSE[slug] ?? null;

/** The exam page slug for an exam name, or null when it has no page */
export const examSlug = (name: string): string | null => SLUGS[name] ?? null;

export const examPath = (slug: string) => `/colleges/exam/${slug}`;

/** Exams that appear in at least one verified course and have a page, A to Z */
export function examsInUse(colleges: CollegeView[]): { slug: string; name: string }[] {
  const names = new Set(colleges.flatMap((c) => c.courses.flatMap((k) => k.entranceExams)));
  return [...names]
    .filter((n) => examSlug(n))
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ slug: examSlug(name)!, name }));
}

/** The exam's name and each verified college with the verified courses that accept it */
export function collegesForExam(colleges: CollegeView[], slug: string) {
  const name = Object.keys(SLUGS).find((n) => SLUGS[n] === slug) ?? null;
  if (!name) return null;
  const list = colleges
    .map((college) => ({ college, courses: college.courses.filter((k: CourseView) => k.entranceExams.includes(name)) }))
    .filter((x) => x.courses.length > 0);
  return { name, list };
}
