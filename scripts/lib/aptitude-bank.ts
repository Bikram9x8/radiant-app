// Reads data/tests/aptitude-bank.md (40 questions in 4 sets of 10: Numerical, Logical, Verbal, Spatial), word for
// word. Each question becomes one import row: question text (without the "N. (Easy)" label), options A–D, the
// correct letter and the worked solution as the explanation. Pure (no database).
import fs from "node:fs";

export const BANK_FILE = "C:/radiant edu/data/tests/aptitude-bank.md";
export const SETS = ["Numerical", "Logical", "Verbal", "Spatial"] as const;
export type SetName = (typeof SETS)[number];

export type BankQuestion = {
  no: number;
  set: SetName;
  level: "Easy" | "Medium" | "Hard";
  text: string;
  options: [string, string, string, string];
  correct: "A" | "B" | "C" | "D";
  solution: string;
};

/** The score bands of the bank's header (per set, 0–10) */
export const BANDS = [
  { min: 8, label: "Strong" },
  { min: 5, label: "Average" },
  { min: 0, label: "Needs practice" },
];
export const TIME_LIMIT_MIN = 10;

// Markdown line breaks ("  " at the end) and bold markers are formatting, not text
const clean = (s: string) => s.replace(/\s+$/, "").trim();

export function parseBank(md: string = fs.readFileSync(BANK_FILE, "utf8")): BankQuestion[] {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: BankQuestion[] = [];
  let set: SetName | null = null;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^## (\w+)\s*$/);
    if (h) {
      set = (SETS as readonly string[]).includes(h[1]) ? (h[1] as SetName) : null;
      continue;
    }
    const q = lines[i].match(/^\*\*(\d+)\. \((Easy|Medium|Hard)\)\*\* (.+)$/);
    if (!q) continue;
    if (!set) throw new Error(`Question ${q[1]} is outside a set heading`);
    const options: string[] = [];
    let j = i + 1;
    for (const letter of ["A", "B", "C", "D"]) {
      const m = lines[j]?.match(new RegExp(`^${letter}\\) (.+)$`));
      if (!m) throw new Error(`Question ${q[1]}: option ${letter} not found on line ${j + 1}`);
      options.push(clean(m[1]));
      j++;
    }
    const a = lines[j]?.match(/^\*\*Answer:\*\* ([A-D])\) (.+)$/);
    if (!a) throw new Error(`Question ${q[1]}: answer line not found on line ${j + 1}`);
    j++;
    const s = lines[j]?.match(/^\*\*Solution:\*\* (.+)$/);
    if (!s) throw new Error(`Question ${q[1]}: solution line not found on line ${j + 1}`);
    let solution = clean(s[1]);
    // A solution may run on over more lines until the next blank line
    while (lines[j + 1] && lines[j + 1].trim() !== "" && !/^\*\*\d+\./.test(lines[j + 1]) && !/^## /.test(lines[j + 1])) {
      j++;
      solution += " " + clean(lines[j]);
    }
    const correct = a[1] as BankQuestion["correct"];
    const answerText = clean(a[2]);
    if (answerText !== options["ABCD".indexOf(correct)]) {
      throw new Error(`Question ${q[1]}: answer text "${answerText}" is not option ${correct} ("${options["ABCD".indexOf(correct)]}")`);
    }
    out.push({
      no: Number(q[1]),
      set,
      level: q[2] as BankQuestion["level"],
      text: clean(q[3]),
      options: options as BankQuestion["options"],
      correct,
      solution,
    });
    i = j;
  }
  return out;
}

/** The practice test of one set: its title and description (shown on the test's intro screen) */
export function setTest(set: SetName) {
  return {
    title: `Aptitude practice: ${set}`,
    description: `10 questions · 10 minutes. Practice only: no IQ, no percentile. Score bands: 8–10 Strong · 5–7 Average · 0–4 Needs practice. After you submit, you see the correct answer and a worked solution for every question.`,
    file: `aptitude-${set.toLowerCase()}.xlsx`,
  };
}

/** The new chapter (CourseNode) the four tests and 40 questions belong to: Competitive › Aptitude practice */
export const CHAPTER = { parentSlug: "competitive", name: "Aptitude practice", slug: "aptitude-practice", kind: "CHAPTER" } as const;
