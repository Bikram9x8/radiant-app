// Per-attempt shuffle for MCQ tests: the option order of each question (and the question order, when the test has
// shuffleQuestions on) is worked out from one random seed per attempt. The seed travels inside the signed start
// token, so the server can work out the same order again at submit time (to save what the student saw) without
// trusting the browser. Scoring never uses positions: the browser sends the ORIGINAL option letter that was picked,
// and that letter is compared with the question's correctOption.
// Server only (node:crypto). Client code only receives the layout (QuestionLayout[]).
import { createHash, randomBytes } from "crypto";
import { MCQ_OPTIONS, type McqOptionKey } from "@/lib/mcq-shared";

/** The original options in the order shown, e.g. "CADB" = shown 1st is original C, 2nd is A … */
export type OptionOrder = string;
/** One question as shown in an attempt: its id and its option order */
export type QuestionLayout = { id: string; options: OptionOrder };

export const IDENTITY: OptionOrder = MCQ_OPTIONS.join("");

/** A new random seed for one attempt (URL-safe, 16 characters) */
export function newSeed(): string {
  return randomBytes(12).toString("base64url");
}

// Deterministic Fisher–Yates driven by sha256(seed : salt), so the same seed always gives the same order
function seededPermutation<T>(items: readonly T[], seed: string, salt: string): T[] {
  const out = [...items];
  let bytes = createHash("sha256").update(`${seed}:${salt}`).digest();
  let k = 0;
  const next = () => {
    if (k + 4 > bytes.length) {
      bytes = createHash("sha256").update(bytes).digest();
      k = 0;
    }
    const v = bytes.readUInt32BE(k);
    k += 4;
    return v;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = next() % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Options whose meaning depends on their place in the list ("All of the above", "None of these", "Both A and B",
// "A and C") are never shuffled, even when the question isn't marked keepOptionOrder.
const ORDER_DEPENDENT = [
  /\b(all|none|any|both|neither|either)\s+of\s+(the\s+)?(above|these|them|those)\b/i,
  // "Both A and B", "Neither (A) nor (C)" (a plain "Neither of the boys…" is ordinary text and may move)
  /\b(both|neither|either)\s+\(?[A-D]\)?\s+(and|nor|or)\s+\(?[A-D]\)?(?!\w)/i,
  /\boption\s*\(?[A-D]\)?(?![\w])/i,
  /^\(?[A-D]\)?\s*(and|or|&|,)\s*\(?[A-D]\)?(\s*(and|or|&|,)\s*\(?[A-D]\)?)*$/i,
];
export function orderDependent(options: readonly string[]): boolean {
  return options.some((o) => ORDER_DEPENDENT.some((re) => re.test(o.trim())));
}

/** The option order for one question in one attempt */
export function optionOrderFor(seed: string | null, questionId: string, keep: boolean): OptionOrder {
  if (!seed || keep) return IDENTITY;
  return seededPermutation(MCQ_OPTIONS, seed, `o:${questionId}`).join("");
}

/**
 * The layout of one attempt: the questions in the order shown, each with its option order.
 * `questions` are in the test's own order; `keep` = keepOptionOrder or order-dependent options.
 * Without a seed (tokens from before the shuffle), everything stays in the test's order.
 */
export function attemptLayout(
  seed: string | null,
  questions: readonly { id: string; keep: boolean }[],
  shuffleQuestions: boolean,
): QuestionLayout[] {
  const ordered = seed && shuffleQuestions ? seededPermutation(questions, seed, "q") : [...questions];
  return ordered.map((q) => ({ id: q.id, options: optionOrderFor(seed, q.id, q.keep) }));
}

/** The original option letter shown at a place (0-based) */
export function originalAt(order: OptionOrder, shownIndex: number): McqOptionKey {
  return order[shownIndex] as McqOptionKey;
}

/** Where (0-based) an original option is shown */
export function shownIndexOf(order: OptionOrder, original: McqOptionKey): number {
  return order.indexOf(original);
}

/** A valid option order: a permutation of A, B, C, D */
export function isOptionOrder(value: unknown): value is OptionOrder {
  return typeof value === "string" && value.length === 4 && [...value].sort().join("") === IDENTITY;
}
