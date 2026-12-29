// Career test scoring: pure functions, no I/O (server and client).
//
// Answers are one array of 50 entries, null = not answered yet:
// - [0..29]  Part A: 0–4 on the scale Strongly dislike (0) … Strongly like (4)
// - [30..49] Part B: the ORIGINAL index (0–3) of the option the student picked. Options are shuffled on
//            screen, but the stored value is always the option's position in QB, so scoring never
//            depends on the on-screen order.
import { AREAS, AREA_ORDER, DIR, QB, TYPES, TYPE_ORDER, type AreaKey, type LevelKey, type TypeKey } from "./data";
import { PART_A, TOTAL_QUESTIONS, interestItems } from "./items";

export type Answers = (number | null)[];
export type InterestScores = Record<TypeKey, number>;
export type AptitudeScores = Record<AreaKey, number>;
export type AptitudeLevel = "Strong" | "Average" | "Needs practice";

/** Score per RIASEC type = sum of its 5 items (0–20) in the group's own item list. Unanswered items count as 0. */
export function scoreInterests(answers: Answers, level: LevelKey): InterestScores {
  const s: InterestScores = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  interestItems(level).forEach(([, type], i) => {
    const v = answers[i];
    if (typeof v === "number" && v >= 0 && v <= 4) s[type] += v;
  });
  return s;
}

/** Score per aptitude area = number of its 5 questions answered correctly (0–5). */
export function scoreAptitude(answers: Answers): AptitudeScores {
  const s: AptitudeScores = { N: 0, L: 0, V: 0, S: 0 };
  QB.forEach(([area, , , correct], i) => {
    if (answers[PART_A + i] === correct) s[area] += 1;
  });
  return s;
}

/** All six types, highest score first. Ties keep the order R, I, A, S, E, C. */
export function topTypes(scores: InterestScores): TypeKey[] {
  // Array.prototype.sort is stable, so equal scores stay in TYPE_ORDER
  return [...TYPE_ORDER].sort((a, b) => scores[b] - scores[a]);
}

/** 4–5 Strong · 2–3 Average · 0–1 Needs practice (never "weak") */
export function aptitudeLevel(score: number): AptitudeLevel {
  if (score >= 4) return "Strong";
  if (score >= 2) return "Average";
  return "Needs practice";
}

/** The interest code from the top two types, e.g. "Social – Investigative" */
export function interestCode(order: TypeKey[]): string {
  return `${TYPES[order[0]].n} – ${TYPES[order[1]].n}`;
}

/** The short code letters, e.g. "SI" (stored with a saved attempt) */
export function interestLetters(order: TypeKey[]): string {
  return order.slice(0, 2).join("");
}

export type Direction = {
  type: TypeKey;
  /** "Social · helper and teacher" */
  label: string;
  color: string;
  head: string;
  items: string[];
  /** Exams line (Class 11–12 only), e.g. "NEET · JEE Main · CUET" */
  exams: string | null;
};

/**
 * Direction cards for the top three types at the student's level (from DIR):
 * - Class 9–10: the stream, and the courses as "Later: …"
 * - Class 11–12: courses to explore, plus the exams line
 * - Graduate: fields and next steps
 */
export function directionsFor(level: LevelKey, order: TypeKey[]): Direction[] {
  return order.slice(0, 3).map((k) => {
    const d = DIR[k];
    const base = { type: k, label: `${TYPES[k].n} · ${TYPES[k].d}`, color: TYPES[k].c };
    if (level === "9-10") return { ...base, head: `Stream: ${d.s}`, items: d.later.map((x) => `Later: ${x}`), exams: null };
    if (level === "11-12") return { ...base, head: "Courses to explore", items: d.later, exams: d.ex };
    return { ...base, head: "Fields and next steps", items: d.g, exams: null };
  });
}

/** Everything the result page and the report show, from the answers alone */
export function computeResult(answers: Answers, level: LevelKey) {
  const interests = scoreInterests(answers, level);
  const aptitude = scoreAptitude(answers);
  const order = topTypes(interests);
  return {
    interests,
    aptitude,
    order,
    code: interestCode(order),
    letters: interestLetters(order),
    aptitudeLevels: Object.fromEntries(AREA_ORDER.map((a) => [a, aptitudeLevel(aptitude[a])])) as Record<AreaKey, AptitudeLevel>,
    directions: directionsFor(level, order),
  };
}

// ---------- Links from a direction card to real portal pages ----------
// A card links only to pages that exist right now: "colleges for <course>" when a VERIFIED college offers
// that course (/colleges?course=<id>, or the B.Sc. Nursing page for nursing), and an exam page when one exists
// (/colleges/exam/<slug>).
// Otherwise the card has no link (never a dead link).

/** Course ids on the portal that a DIR course name stands for */
const COURSE_MATCH: [RegExp, string, string][] = [
  [/B\.Sc\.? Nursing/, "bsc-nursing", "B.Sc. Nursing"],
  [/B\.Tech CSE/, "btech-cse", "B.Tech CSE"],
  [/\bBCA\b/, "bca", "BCA"],
  [/\bMBA\b/, "mba", "MBA"],
];
/** Exam page slugs for the exam names used in DIR */
const EXAM_MATCH: [RegExp, string, string][] = [
  [/JEE Main/, "jee-main", "JEE Main"],
  [/\bCUET\b/, "cuet-ug", "CUET UG"],
  [/\bNEET\b/, "neet-ug", "NEET UG"],
  [/\bCAT\b/, "cat", "CAT"],
];

export type DirectionLink = { href: string; label: string };

/** Links for what the card SHOWS (its items and its exams line), limited to pages that exist. `nursingPath` = the B.Sc. Nursing page */
export function directionLinks(
  dir: Direction,
  available: { courses: string[]; exams: string[] },
  nursingPath: string,
): DirectionLink[] {
  const text = [...dir.items, dir.exams ?? ""].join(" · ");
  const links: DirectionLink[] = [];
  for (const [re, id, name] of COURSE_MATCH)
    if (re.test(text) && available.courses.includes(id))
      links.push({ href: id === "bsc-nursing" ? nursingPath : `/colleges?course=${id}`, label: `Colleges for ${name}` });
  for (const [re, slug, name] of EXAM_MATCH)
    if (re.test(text) && available.exams.includes(slug)) links.push({ href: `/colleges/exam/${slug}`, label: `Colleges that accept ${name}` });
  return links;
}

/** A complete, valid set of 50 answers (Part A 0–4, Part B 0–3, all whole numbers), or null */
export function validAnswers(x: unknown): number[] | null {
  if (!Array.isArray(x) || x.length !== TOTAL_QUESTIONS) return null;
  const ok = x.every((v, i) => Number.isInteger(v) && v >= 0 && v <= (i < PART_A ? 4 : 3));
  return ok ? (x as number[]) : null;
}

// ---------- Sample result ----------
/** Fixed sample answers for "See a sample result" (labelled SAMPLE, never saved). Deterministic, so the
 *  sample looks the same for everyone: strongest in Social and Investigative, most reasoning answers right. */
export function sampleAnswers(level: LevelKey): Answers {
  const pts: Record<string, number> = { S: 4, I: 3, A: 2, E: 2, C: 1, R: 1 };
  const a: Answers = interestItems(level).map(([, t], i) => Math.min(4, pts[t] + (i % 3 === 0 && t !== "S" && t !== "I" ? 1 : 0)));
  QB.forEach(([, , , correct], i) => a.push(i % 4 === 3 ? (correct + 1) % 4 : correct));
  return a;
}

/** What each interest type enjoys doing, for the summary sentence (the short labels stay on the bars and cards) */
export const ENJOY: Record<TypeKey, string> = {
  R: "working hands-on with tools and machines",
  I: "researching and solving problems",
  A: "creating, writing and designing",
  S: "helping and teaching people",
  E: "leading and persuading people",
  C: "organising information and keeping things in order",
};

/** The one-paragraph summary under the heading and at the top of the printed report. The directions come from the
 *  interest scores only (directionsFor), so it never says that they match the reasoning scores too. */
export function summaryText(r: ReturnType<typeof computeResult>) {
  const strong = AREA_ORDER.filter((a) => r.aptitude[a] >= 4).map((a) => AREAS[a].n.toLowerCase());
  return (
    `You enjoy ${ENJOY[r.order[0]]}, and ${ENJOY[r.order[1]]}. ` +
    (strong.length
      ? `Your strongest reasoning areas are ${strong.join(", ")}.`
      : "Keep practising your reasoning skills; they get stronger quickly with practice.") +
    " The directions below come from your interests; your reasoning scores are shown separately."
  );
}
