// The class-wise tests (Class 5–6, 7–8 and 9–10): three tests per class group, from data/tests/class-tests
// (manifest.json, founder's decisions of 21 Dec 2026: English only, 30 questions each, PAID).
// - Aptitude test and Reasoning skills test: practice tests in the MCQ module (scripts/import-class-tests.ts), one
//   chapter per class group under Competitive, the chapters INACTIVE so they never show on the course pages.
// - Personality (self-discovery): the shared /tests engine (lib/tests/class-personality).
// Never call any of them an "IQ" test. Pure data and functions: safe on server and client.

export const CLASS_BANDS = ["5-6", "7-8", "9-10"] as const;
export type ClassBand = (typeof CLASS_BANDS)[number];

export const CLASS_BAND_LABEL: Record<ClassBand, string> = {
  "5-6": "Class 5–6",
  "7-8": "Class 7–8",
  "9-10": "Class 9–10",
};

export const isClassBand = (x: unknown): x is ClassBand => typeof x === "string" && (CLASS_BANDS as readonly string[]).includes(x);

/** The page of one class group: its three tests */
export const classPath = (band: ClassBand) => `/tests/class/${band}`;

/** The MCQ chapter of each class group: a CHAPTER under the Competitive course, created INACTIVE by the importer */
export const CLASS_CHAPTER: Record<ClassBand, { slug: string; name: string }> = {
  "5-6": { slug: "class-tests-5-6", name: "Class tests: Class 5–6" },
  "7-8": { slug: "class-tests-7-8", name: "Class tests: Class 7–8" },
  "9-10": { slug: "class-tests-9-10", name: "Class tests: Class 9–10" },
};
export const CLASS_CHAPTER_SLUGS: string[] = CLASS_BANDS.map((b) => CLASS_CHAPTER[b].slug);
export const CLASS_TESTS_COURSE = "competitive";

/** The class group of a chapter slug, or null for every other chapter */
export function bandOfChapterSlug(slug: string): ClassBand | null {
  return CLASS_BANDS.find((b) => CLASS_CHAPTER[b].slug === slug) ?? null;
}

export type ClassMcqKind = "aptitude" | "reasoning";

/** The six MCQ tests: titles exactly as in manifest.json (the importer checks them against the manifest) */
export const CLASS_MCQ_TESTS: { kind: ClassMcqKind; band: ClassBand; title: string; file: string; description: string }[] =
  CLASS_BANDS.flatMap((band) => [
    {
      kind: "aptitude" as const,
      band,
      title: `Aptitude test: ${CLASS_BAND_LABEL[band]}`,
      file: `aptitude-class-${band}.xlsx`,
      description: "30 questions on numbers, language and everyday problem-solving. One correct answer each.",
    },
    {
      kind: "reasoning" as const,
      band,
      title: `Reasoning skills test: ${CLASS_BAND_LABEL[band]}`,
      file: `reasoning-class-${band}.xlsx`,
      description: "30 questions on patterns, series, codes, directions and logic. One correct answer each.",
    },
  ]);

export const CLASS_MCQ_QUESTIONS = 30;
export const CLASS_MCQ_MINUTES = 30;

/** Score bands of the aptitude and reasoning tests (0–30): 24–30 Strong · 15–23 Good · 0–14 Needs practice */
export const CLASS_MCQ_BANDS = [
  { min: 24, label: "Strong" },
  { min: 15, label: "Good" },
  { min: 0, label: "Needs practice" },
];
/** The bands above are set for this many questions */
export const CLASS_MCQ_BANDS_OUT_OF = 30;

/** Ages offered on the class tests' intro pages (founder, 23 Dec 2026: 9 to 16). Every class-test user is a minor. */
export const CLASS_TEST_AGES: number[] = Array.from({ length: 8 }, (_, i) => 9 + i);
export const CLASS_TEST_MIN_AGE = 9;
export const CLASS_TEST_MAX_AGE = 16;

/** What each card on a class page says about the test */
export const CLASS_TEST_ABOUT: Record<ClassMcqKind | "personality", { title: string; about: string; size: string; color: string }> = {
  aptitude: {
    title: "Aptitude test",
    about: "Numbers, language and everyday problem-solving, with the answer and an explanation for every question.",
    size: "30 questions · 30 minutes",
    color: "#B8461A",
  },
  reasoning: {
    title: "Reasoning skills test",
    about: "Patterns, series, codes, directions and logic, with the answer and an explanation for every question.",
    size: "30 questions · 30 minutes",
    color: "#2563A8",
  },
  personality: {
    title: "Personality (self-discovery)",
    about: "Five sides of how you usually are. No right or wrong answers, and no area is good or bad.",
    size: "30 statements · about 6–8 minutes",
    color: "#9D3A6E",
  },
};
