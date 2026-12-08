// The study habits test: content copied VERBATIM from data/tests/learning-style.md (final, 8 Dec 2026). All items are
// original (written for Radiant). Deliberately NOT a "learning styles" label test: it measures study habits and shows
// preferences only, with advice to mix methods. A new wording needs a new VERSION so saved answers keep their meaning.
// Pure data: safe on server and client.
import type { Screen, TestDef } from "../engine";

export const STUDY_SLUG = "study-habits";
export const STUDY_PATH = "/tests/study-habits";
export const VERSION = 1;

/** Five habit areas */
export type AreaKey = "Plan" | "Focus" | "Revise" | "Exam" | "Calm";
export const AREA_ORDER: AreaKey[] = ["Plan", "Focus", "Revise", "Exam", "Calm"];
/** Three preferences (shown as preferences only, never as a label) */
export type PrefKey = "Pictures" | "Words" | "Doing";
export const PREF_ORDER: PrefKey[] = ["Pictures", "Words", "Doing"];

export const AREA_COLORS: Record<AreaKey, string> = {
  Plan: "#2563A8",
  Focus: "#0E766D",
  Revise: "#9D3A6E",
  Exam: "#B45309",
  Calm: "#475569",
};

/** Scale: 0 Never · 1 Rarely · 2 Sometimes · 3 Often · 4 Almost always */
export const HABIT_SCALE = ["Never", "Rarely", "Sometimes", "Often", "Almost always"] as const;
export const PROMPT = "How often is this true for you?";

// [statement, area, reverse] in the spec's mixed order (R = reverse scored: score = 4 − answer)
export const ITEMS: [text: string, area: AreaKey | PrefKey, reverse: boolean][] = [
  ["I make a weekly study plan and mostly follow it.", "Plan", false],
  ["I can study for 30 minutes without checking my phone.", "Focus", false],
  ["After reading a chapter, I close the book and try to recall the main points.", "Revise", false],
  ["I start preparing for exams at least two weeks before.", "Exam", false],
  ["I feel so nervous before exams that I can't think clearly.", "Calm", true],
  ["I leave homework until the last minute.", "Plan", true],
  ["I study in a place with noise, TV or people talking.", "Focus", true],
  ["I solve practice questions or old papers instead of only reading.", "Revise", false],
  ["I read the whole question paper before I start writing.", "Exam", false],
  ["When I feel stressed, I take a short break, breathe slowly or go for a walk.", "Calm", false],
  ["I know which subjects need the most time and plan for them.", "Plan", false],
  ["I keep my phone in another room or on silent while studying.", "Focus", false],
  ["I revise old chapters again after a few days or weeks, not only once.", "Revise", false],
  ["I check my answers before submitting a test.", "Exam", false],
  ["I sleep less than six hours on most nights before exams.", "Calm", true],
  ['I set a small goal for each study session (for example, "finish 10 questions").', "Plan", false],
  ["My mind drifts and I have to re-read the same page many times.", "Focus", true],
  ["I explain what I learned to a friend or to myself out loud.", "Revise", false],
  ["I practise writing answers within the time limit.", "Exam", false],
  ["I talk to someone (family, friend, teacher) when studies feel too much.", "Calm", false],
  ["I don't know what I'm going to study until I sit down.", "Plan", true],
  ["I take short breaks (5–10 minutes) after every 30–50 minutes of study.", "Focus", false],
  ["I only highlight or re-read my notes when revising.", "Revise", true],
  ["I learn from my mistakes in tests by checking what went wrong.", "Exam", false],
  ["I think one bad mark means I am a bad student.", "Calm", true],
  ["I understand diagrams, charts and mind-maps quickly.", "Pictures", false],
  ["I like to learn by reading and writing notes in my own words.", "Words", false],
  ["I understand best when I do something with my hands or try it out.", "Doing", false],
  ["I remember things better when I draw them or see a video.", "Pictures", false],
  ["I remember things better when I hear them explained or discuss them.", "Words", false],
  ["I like practicals, models and real examples more than theory.", "Doing", false],
  ["I write down homework and test dates as soon as I get them.", "Plan", false],
  ["I study at the same time and place most days.", "Focus", false],
  ["I make my own short notes or flashcards for revision.", "Revise", false],
  ["I know the exam pattern and marks for each section.", "Exam", false],
  ["I do something I enjoy (sport, music, a hobby) most days.", "Calm", false],
];

/** Item id of item i (0-based): "q1" … "q36" */
export const itemId = (i: number) => `q${i + 1}`;
/** The items whose raw answer "Almost always" (4) shows the safety box: item 5 and item 25 */
export const SAFETY_ITEMS = [itemId(4), itemId(24)];

const screens: Screen[] = ITEMS.map(([text], i) => ({ kind: "scale", id: itemId(i), part: 0, text, scale: HABIT_SCALE }));

export const STUDY_DEF: TestDef = {
  slug: STUDY_SLUG,
  version: VERSION,
  title: "Study habits test",
  parts: [{ title: "How you study", prompt: PROMPT }],
  screens,
};

/** Class level chosen on the intro page (Class 8 and above, graduates too) */
export const STUDY_LEVELS: [string, string][] = [
  ["8", "Class 8"],
  ["9-10", "Class 9–10"],
  ["11-12", "Class 11–12"],
  ["grad", "Graduate"],
];

export type HabitBand = "Strong habit" | "Getting there" | "Work on this";

/** One tip per area and band (the spec's full table, word for word) */
export const TIPS: Record<AreaKey, Record<HabitBand, string>> = {
  Plan: {
    "Strong habit": "Great planning. Add one weekly review: what worked, what didn't, and adjust next week's plan.",
    "Getting there": "You plan sometimes. Make it a habit: same day each week, 10 minutes, write the plan down.",
    "Work on this": "Each Sunday, write 3 study goals for the week on paper and tick them off.",
  },
  Focus: {
    "Strong habit": "You focus well. Protect it: keep your best study hours for the hardest subject.",
    "Getting there": "Good start. Try 25-minute focus blocks with the phone away, and slowly make them longer.",
    "Work on this": "Try 25 minutes of study with the phone in another room, then a 5-minute break.",
  },
  Revise: {
    "Strong habit": "You revise actively. Keep mixing topics in one session and testing yourself without notes.",
    "Getting there": "Add one active step: after reading, close the book and write what you remember, then check.",
    "Work on this":
      "After each chapter, close the book, write what you remember, then check. Revise again after 1 day, 1 week, 1 month.",
  },
  Exam: {
    "Strong habit": "Strong exam habits. Keep solving timed papers and track which question types still cost you marks.",
    "Getting there": "Solve one full past paper per subject under a timer, then go through every mistake.",
    "Work on this": "Solve one old paper per subject under a timer before the exam.",
  },
  Calm: {
    "Strong habit": "You handle pressure well. Keep your sleep and hobbies steady during exam weeks too.",
    "Getting there": "Notice what stresses you most. Plan breaks, sleep 7–9 hours and talk when it builds up.",
    "Work on this": "Sleep 7–9 hours, keep a hobby, and talk to someone you trust when it feels too much.",
  },
};

export const PREFS_TITLE = "How you like to take in information";
export const MIX = "You like a mix";
/** "You seem to enjoy learning through <top preference>. Use it — but mix methods: …" */
export const prefLine = (top: PrefKey) =>
  `You seem to enjoy learning through ${top.toLowerCase()}. Use it — but mix methods: research shows that combining pictures, words and practice works better than sticking to one style.`;
export const SAFETY_TEXT = "Exams can feel heavy. You're not alone — talk to a parent, teacher or counsellor.";
export const DISCLAIMER = "A self-check of study habits for guidance, not a psychological assessment.";
