// The stream selector (after Class 10): content copied VERBATIM from data/tests/stream-selector.md (final,
// reviewed 8 Dec 2026). All items are original (written for Radiant). Do not reword them; a new wording needs a
// new VERSION so saved answers keep their meaning.
// Pure data: safe on server and client.
import type { Screen, TestDef } from "../engine";

export const STREAM_SLUG = "stream-selector";
export const STREAM_PATH = "/tests/stream-selector";
export const VERSION = 1;

/** The four Class 11 streams, in the spec's tie-break order (M, N, C, A) */
export type StreamKey = "M" | "N" | "C" | "A";
export const STREAM_ORDER: StreamKey[] = ["M", "N", "C", "A"];

export const STREAMS: Record<StreamKey, { name: string; subjects: string; color: string }> = {
  M: { name: "Medical", subjects: "Physics, Chemistry, Biology (PCB)", color: "#0E766D" },
  N: { name: "Non-medical", subjects: "Physics, Chemistry, Maths (PCM)", color: "#2563A8" },
  C: { name: "Commerce", subjects: "Accountancy, Business Studies, Economics; Maths optional", color: "#B45309" },
  A: {
    name: "Arts / Humanities",
    subjects: "History, Political Science, Geography, Psychology, languages and more",
    color: "#9D3A6E",
  },
};

/** Class level chosen on the intro page (Class 9–10; Class 11 for students who want to switch) */
export type StreamLevel = "9" | "10" | "11";
export const STREAM_LEVELS: [StreamLevel, string][] = [
  ["9", "Class 9"],
  ["10", "Class 10"],
  ["11", "Class 11"],
];

// Part 1: subject comfort. Scale: 0 Really dislike · 1 Dislike · 2 OK · 3 Like · 4 Love
export const SUBJECT_SCALE = ["Really dislike", "Dislike", "OK", "Like", "Love"] as const;
export const SUBJECTS: [id: string, text: string][] = [
  ["s1", "Mathematics"],
  ["s2", "Science — Biology part"],
  ["s3", "Science — Physics and Chemistry part"],
  ["s4", "Social Science (History, Geography, Civics, Economics)"],
];

// Part 2: interest statements, 6 per stream, in the spec's mixed order.
// Scale (same as the career test): 0 Strongly dislike · 1 Dislike · 2 Unsure · 3 Like · 4 Strongly like
export const INTEREST_SCALE = ["Strongly dislike", "Dislike", "Unsure", "Like", "Strongly like"] as const;
export const INTERESTS: [text: string, stream: StreamKey][] = [
  ["learning how the human body works", "M"],
  ["solving tricky maths problems", "N"],
  ["keeping track of money and accounts", "C"],
  ["reading about history and how societies changed", "A"],
  ["caring for sick or injured people", "M"],
  ["building or repairing machines and gadgets", "N"],
  ["running a small shop or business", "C"],
  ["writing stories, articles or poems", "A"],
  ["studying plants, animals and living things", "M"],
  ["writing computer programs or apps", "N"],
  ["understanding how prices, banks and markets work", "C"],
  ["debating about current issues and laws", "A"],
  ["doing experiments in a biology or chemistry lab", "M"],
  ["designing bridges, buildings or electrical circuits", "N"],
  ["planning a budget for an event or a family", "C"],
  ["learning new languages", "A"],
  ["learning about medicines and how they heal", "M"],
  ["finding out how physics explains motion, light and electricity", "N"],
  ["selling or marketing a product", "C"],
  ["studying why people think and behave the way they do", "A"],
  ["helping in a hospital, clinic or health camp", "M"],
  ["using maths to work out speed, distance or angles", "N"],
  ["reading about successful companies and how they grew", "C"],
  ["drawing, music, design or other creative work", "A"],
];
/** Item id of interest statement i (0-based): "i1" … "i24" */
export const interestId = (i: number) => `i${i + 1}`;

// Part 3: two practical questions (not scored, shown with the result)
export const P1 = { id: "p1", text: "Are you ready to take Maths in Class 11 and 12?", options: ["Yes", "Not sure", "No"] } as const;
export const P2 = {
  id: "p2",
  text: "Which matters most to you right now?",
  options: ["A secure job", "A creative career", "Helping people", "Running a business", "Not sure yet"],
} as const;
/** Index of "No" in P1 */
export const P1_NO = 2;

const screens: Screen[] = [
  ...SUBJECTS.map(([id, text]): Screen => ({ kind: "scale", id, part: 0, text, scale: SUBJECT_SCALE })),
  {
    kind: "numbers",
    part: 0,
    text: "Your last exam marks in Maths and Science (%)",
    help: "Optional: you may leave these blank.",
    fields: [
      { id: "mathsMarks", label: "Maths (%)", min: 0, max: 100 },
      { id: "scienceMarks", label: "Science (%)", min: 0, max: 100 },
    ],
  },
  ...INTERESTS.map(([text], i): Screen => ({ kind: "scale", id: interestId(i), part: 1, text, scale: INTEREST_SCALE })),
  { kind: "choice", id: P1.id, part: 2, text: P1.text, options: P1.options },
  { kind: "choice", id: P2.id, part: 2, text: P2.text, options: P2.options },
];

export const STREAM_DEF: TestDef = {
  slug: STREAM_SLUG,
  version: VERSION,
  title: "Stream selector",
  parts: [
    { title: "Part 1 · Subject comfort", prompt: "How do you feel about these subjects in school?" },
    { title: "Part 2 · Your interests", prompt: "How much would you enjoy…" },
    { title: "Part 3 · Two practical questions", prompt: "Choose one answer" },
  ],
  screens,
};

/** Questions the student answers (the marks screen counts as one, optional) */
export const QUESTION_COUNT = screens.length;

// Result page: "What this stream opens", 3–4 example courses per stream (from the spec). A course links only to a
// portal page that exists right now: `course` = colleges offering that course (a VERIFIED college must offer it),
// `exam` = the exam's college page (it must exist). Everything else is plain text, never a dead link.
export type Opening = { text: string; course?: string; exam?: string; linkLabel?: string };
export const OPENS: Record<StreamKey, Opening[]> = {
  M: [
    { text: "B.Sc. Nursing", course: "bsc-nursing", linkLabel: "B.Sc. Nursing colleges" },
    { text: "MBBS (NEET UG)", exam: "neet-ug", linkLabel: "Colleges that accept NEET UG" },
    { text: "Pharmacy" },
    { text: "Allied health" },
  ],
  N: [
    { text: "B.Tech / B.E.", course: "btech-cse", linkLabel: "B.Tech/B.E. CSE colleges" },
    { text: "BCA", course: "bca", linkLabel: "BCA colleges" },
    { text: "Architecture (JEE Main)", exam: "jee-main", linkLabel: "Colleges that accept JEE Main" },
  ],
  C: [{ text: "B.Com" }, { text: "BBA" }, { text: "CA" }],
  A: [{ text: "BA" }, { text: "Law" }, { text: "Journalism" }, { text: "Design" }],
};

// "You said <answer> matters most — …" with one helpful line. The spec asks for one line per answer without
// giving them: these lines are new (Claude Code, 8 Dec 2026) and wait for the founders' approval.
export const P2_LINES: string[] = [
  "steady careers start from every stream, so pick the subjects you can keep up with for two years.",
  "creative careers such as design, media and architecture are open from more than one stream.",
  "helping careers such as nursing, teaching and counselling can start from more than one stream.",
  "business owners come from every stream; Commerce teaches accounts and how business works.",
  "that's normal in Class 9 or 10. The career test or a talk with a counsellor can help.",
];

export const DISCLAIMER =
  "This is a guide to help you think, not a decision. Talk to your parents, teachers or a counsellor.";
