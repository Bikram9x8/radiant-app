// The shared test engine for the /tests hub: what a test is made of, and the checks every test uses.
// A test is a list of screens (one question per screen, as in the career test). Answers are kept as
// { itemId: value }, so a screen may hold more than one answer (two optional number boxes) and new kinds of
// question can be added without changing saved results.
// Pure data and functions: safe on server and client.

/** A rating scale: the label of each point, the index is the stored value (0, 1, 2 …) */
export type Scale = readonly string[];

export type Screen =
  /** One statement rated on a scale (keys 1–n). `display` = the words shown when they differ from the stored item
   *  text (the personality test shows "I am …" for IPIP's "Am …"); `hint` = a "What does this mean?" note. */
  | { kind: "scale"; id: string; part: number; text: string; scale: Scale; display?: string; hint?: string }
  /** One question with a few answers, not rated (keys 1–n) */
  | { kind: "choice"; id: string; part: number; text: string; options: readonly string[] }
  /** Number boxes on one screen; each may be left blank (stored as BLANK) */
  | { kind: "numbers"; part: number; text: string; help?: string; fields: readonly NumberField[] };

export type NumberField = { id: string; label: string; min: number; max: number };

export type Part = { title: string; prompt: string };

export type TestDef = {
  slug: string;
  /** Item-set version: saved with every result, so old answers keep their meaning */
  version: number;
  title: string;
  parts: readonly Part[];
  screens: readonly Screen[];
};

/** Answers by item id. A number box left blank is stored as BLANK. */
export type Answers = Record<string, number>;

/** A number box the student left blank */
export const BLANK = -1;

/** The item ids a screen answers */
export function screenIds(s: Screen): string[] {
  return s.kind === "numbers" ? s.fields.map((f) => f.id) : [s.id];
}

/** Whether the screen has its answer (a numbers screen counts once the student moved on, blanks included) */
export function isAnswered(s: Screen, a: Answers): boolean {
  return screenIds(s).every((id) => Number.isInteger(a[id]));
}

/** The index of the first screen without an answer, or -1 when every screen is answered */
export function firstUnanswered(def: TestDef, a: Answers): number {
  return def.screens.findIndex((s) => !isAnswered(s, a));
}

/**
 * A complete, valid set of answers for this test (exactly its item ids, every value a whole number in range), or
 * null. The server runs this before scoring or saving: nothing else the browser sends is trusted.
 */
export function validAnswers(def: TestDef, x: unknown): Answers | null {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const given = x as Record<string, unknown>;
  const out: Answers = {};
  let count = 0;
  for (const s of def.screens) {
    if (s.kind === "numbers") {
      for (const f of s.fields) {
        const v = given[f.id];
        if (!Number.isInteger(v) || (v !== BLANK && ((v as number) < f.min || (v as number) > f.max))) return null;
        out[f.id] = v as number;
        count++;
      }
    } else {
      const max = (s.kind === "scale" ? s.scale.length : s.options.length) - 1;
      const v = given[s.id];
      if (!Number.isInteger(v) || (v as number) < 0 || (v as number) > max) return null;
      out[s.id] = v as number;
      count++;
    }
  }
  return Object.keys(given).length === count ? out : null;
}
