// Stream selector scoring, exactly as in data/tests/stream-selector.md ("Scoring"). Pure: the server runs it
// before saving (from the answers alone), the result page runs it to show the result.
import { BLANK, type Answers } from "../engine";
import {
  INTERESTS,
  INTEREST_SCALE,
  OPENS,
  P1,
  P1_NO,
  P2,
  STREAM_ORDER,
  interestId,
  type Opening,
  type StreamKey,
} from "./content";

export type FitLabel = "Strong fit" | "Good fit" | "Less likely fit";

export type StreamScore = {
  key: StreamKey;
  /** Sum of the stream's 6 interest items, 0–24 */
  interest: number;
  /** From the subject ratings, 0–8 */
  subject: number;
  /** round(100 × (interest + subject) / 32) */
  fit: number;
  label: FitLabel;
  /** Up to 2 of the stream's activities the student liked most (only ones answered Like or Strongly like) */
  liked: string[];
  /** Reality notes for this stream (they never change the ranking) */
  notes: string[];
};

export type StreamResult = {
  /** The four streams, best fit first */
  ranked: StreamScore[];
  /** "Your interests are spread out …" when all four fits are within 10 points, else null */
  spreadNote: string | null;
  /** P1 and P2 answers as text */
  maths: (typeof P1.options)[number];
  matters: (typeof P2.options)[number];
  mattersIndex: number;
};

export const NOTE_MATHS =
  "Non-medical needs Maths every day in Class 11–12. Talk to your teacher or a counsellor before choosing it.";
// The spec says "similar note for Biology": the Maths note with Medical and Biology in its place
export const NOTE_BIOLOGY =
  "Medical needs Biology every day in Class 11–12. Talk to your teacher or a counsellor before choosing it.";
export const NOTE_COMMERCE =
  "Commerce is possible without Maths, but some courses (like B.Com Hons at many colleges, CA, economics) prefer or need Maths.";
export const NOTE_SPREAD =
  "Your interests are spread out — the career test and a counselling session can help you decide.";

/** 70–100 "Strong fit" · 45–69 "Good fit" · 0–44 "Less likely fit" */
export function fitLabel(fit: number): FitLabel {
  if (fit >= 70) return "Strong fit";
  if (fit >= 45) return "Good fit";
  return "Less likely fit";
}

/** Subject score per stream (0–8): Medical = S2 + S3 · Non-medical = S1 + S3 · Commerce = S1 + S4 · Arts = 2 × S4 */
export function subjectScores(a: Answers): Record<StreamKey, number> {
  return { M: a.s2 + a.s3, N: a.s1 + a.s3, C: a.s1 + a.s4, A: a.s4 + a.s4 };
}

/** Interest score per stream: the sum of its 6 items (0–24) */
export function interestScores(a: Answers): Record<StreamKey, number> {
  const out: Record<StreamKey, number> = { M: 0, N: 0, C: 0, A: 0 };
  INTERESTS.forEach(([, k], i) => (out[k] += a[interestId(i)]));
  return out;
}

/** A mark the student gave (0–100), or null when left blank */
const mark = (v: number | undefined) => (v === undefined || v === BLANK ? null : v);

/** Everything the result shows, from complete answers (validated with validAnswers first) */
export function scoreStream(a: Answers): StreamResult {
  const interest = interestScores(a);
  const subject = subjectScores(a);
  const scores = STREAM_ORDER.map((key) => {
    const fit = Math.round((100 * (interest[key] + subject[key])) / 32);
    // The stream's items the student liked most: highest answer first, then the spec's order; Like (3) or more only
    const liked = INTERESTS.map(([text, k], i) => ({ text, k, v: a[interestId(i)], i }))
      .filter((x) => x.k === key && x.v >= 3)
      .sort((x, y) => y.v - x.v || x.i - y.i)
      .slice(0, 2)
      .map((x) => x.text);
    return { key, interest: interest[key], subject: subject[key], fit, label: fitLabel(fit), liked, notes: [] as string[] };
  });

  // Rank by fit %; ties broken by interest score, then by the order M, N, C, A
  const ranked = [...scores].sort(
    (x, y) => y.fit - x.fit || y.interest - x.interest || STREAM_ORDER.indexOf(x.key) - STREAM_ORDER.indexOf(y.key),
  );
  const top2 = ranked.slice(0, 2).map((s) => s.key);
  const byKey = Object.fromEntries(ranked.map((s) => [s.key, s])) as Record<StreamKey, StreamScore>;

  // Reality notes (shown as notes, never change the ranking)
  const maths = mark(a.mathsMarks);
  const science = mark(a.scienceMarks);
  if (top2.includes("N") && (a.p1 === P1_NO || a.s1 <= 1 || (maths !== null && maths < 50))) byKey.N.notes.push(NOTE_MATHS);
  if (top2.includes("M") && (a.s2 <= 1 || (science !== null && science < 50))) byKey.M.notes.push(NOTE_BIOLOGY);
  if (a.p1 === P1_NO) byKey.C.notes.push(NOTE_COMMERCE);
  const fits = ranked.map((s) => s.fit);
  const spreadNote = Math.max(...fits) - Math.min(...fits) <= 10 ? NOTE_SPREAD : null;

  return {
    ranked,
    spreadNote,
    maths: P1.options[a.p1],
    matters: P2.options[a.p2],
    mattersIndex: a.p2,
  };
}

/** "You enjoy learning how the human body works and caring for sick or injured people." */
export function likedText(liked: string[]): string | null {
  if (!liked.length) return null;
  return `You enjoy ${liked.join(" and ")}.`;
}

/** The scale's word for an interest answer (for the printed report) */
export const interestWord = (v: number) => INTEREST_SCALE[v];

// ---------- Links to real portal pages ----------
/** Pages that exist right now: course ids a VERIFIED college offers, and exam pages */
export type Available = { courses: string[]; exams: string[] };

export type OpeningView = { text: string; href: string | null; linkLabel: string | null };

/** A stream's example courses, each with a link only when its page exists (never a dead link) */
export function openings(key: StreamKey, available: Available, nursingPath: string): OpeningView[] {
  return OPENS[key].map((o: Opening) => {
    let href: string | null = null;
    if (o.course && available.courses.includes(o.course))
      href = o.course === "bsc-nursing" ? nursingPath : `/colleges?course=${o.course}`;
    else if (o.exam && available.exams.includes(o.exam)) href = `/colleges/exam/${o.exam}`;
    return { text: o.text, href, linkLabel: href ? (o.linkLabel ?? o.text) : null };
  });
}

// ---------- Sample result ----------
/** Fixed sample answers for "See a sample result" (labelled SAMPLE, never saved): strongest in Medical. */
export function sampleAnswers(): Answers {
  const a: Answers = { s1: 2, s2: 4, s3: 3, s4: 2, mathsMarks: 68, scienceMarks: 81, p1: 1, p2: 2 };
  const pts: Record<StreamKey, number> = { M: 4, N: 2, C: 1, A: 2 };
  INTERESTS.forEach(([, k], i) => (a[interestId(i)] = Math.min(4, pts[k] + (i % 5 === 0 && k !== "M" ? 1 : 0))));
  return a;
}
