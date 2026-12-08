// The personality test: content copied VERBATIM from data/tests/personality-ipip50.md (final, 8 Dec 2026).
// Items: the 50-item IPIP representation of Goldberg's (1992) Big-Five factor markers, International Personality
// Item Pool (https://ipip.ori.org/New_IPIP-50-item-scale.htm), public domain. Item texts, order and +/- keys were
// checked word for word against ipip.ori.org on 8 Dec 2026 (T64). The stored text is IPIP's; the screen shows it as
// "I …" (an adaptation IPIP allows). A new wording needs a new VERSION so saved answers keep their meaning.
// Pure data: safe on server and client.
import type { Screen, TestDef } from "../engine";

export const PERSONALITY_SLUG = "personality";
export const PERSONALITY_PATH = "/tests/personality";
export const VERSION = 1;

/** E Extraversion, A Agreeableness, C Conscientiousness, S Emotional Stability, O Intellect/Imagination */
export type FactorKey = "E" | "A" | "C" | "S" | "O";
export const FACTOR_ORDER: FactorKey[] = ["E", "A", "C", "S", "O"];

export const FACTORS: Record<FactorKey, { name: string; label: string; color: string }> = {
  E: { name: "Extraversion", label: "Energy from people", color: "#B45309" },
  A: { name: "Agreeableness", label: "Warmth and cooperation", color: "#0E766D" },
  C: { name: "Conscientiousness", label: "Planning and discipline", color: "#2563A8" },
  S: { name: "Emotional Stability", label: "Calm under pressure", color: "#475569" },
  O: { name: "Intellect/Imagination", label: "Ideas and curiosity", color: "#9D3A6E" },
};

/** Answer scale (IPIP labels): stored value 0–4 = answer 1–5 */
export const IPIP_SCALE = [
  "Very inaccurate",
  "Moderately inaccurate",
  "Neither accurate nor inaccurate",
  "Moderately accurate",
  "Very accurate",
] as const;

// [IPIP item text, factor, key] in the IPIP page's order (+ = forward keyed, - = reverse keyed)
export const ITEMS: [text: string, factor: FactorKey, key: "+" | "-"][] = [
  ["Am the life of the party.", "E", "+"],
  ["Feel little concern for others.", "A", "-"],
  ["Am always prepared.", "C", "+"],
  ["Get stressed out easily.", "S", "-"],
  ["Have a rich vocabulary.", "O", "+"],
  ["Don't talk a lot.", "E", "-"],
  ["Am interested in people.", "A", "+"],
  ["Leave my belongings around.", "C", "-"],
  ["Am relaxed most of the time.", "S", "+"],
  ["Have difficulty understanding abstract ideas.", "O", "-"],
  ["Feel comfortable around people.", "E", "+"],
  ["Insult people.", "A", "-"],
  ["Pay attention to details.", "C", "+"],
  ["Worry about things.", "S", "-"],
  ["Have a vivid imagination.", "O", "+"],
  ["Keep in the background.", "E", "-"],
  ["Sympathize with others' feelings.", "A", "+"],
  ["Make a mess of things.", "C", "-"],
  ["Seldom feel blue.", "S", "+"],
  ["Am not interested in abstract ideas.", "O", "-"],
  ["Start conversations.", "E", "+"],
  ["Am not interested in other people's problems.", "A", "-"],
  ["Get chores done right away.", "C", "+"],
  ["Am easily disturbed.", "S", "-"],
  ["Have excellent ideas.", "O", "+"],
  ["Have little to say.", "E", "-"],
  ["Have a soft heart.", "A", "+"],
  ["Often forget to put things back in their proper place.", "C", "-"],
  ["Get upset easily.", "S", "-"],
  ["Do not have a good imagination.", "O", "-"],
  ["Talk to a lot of different people at parties.", "E", "+"],
  ["Am not really interested in others.", "A", "-"],
  ["Like order.", "C", "+"],
  ["Change my mood a lot.", "S", "-"],
  ["Am quick to understand things.", "O", "+"],
  ["Don't like to draw attention to myself.", "E", "-"],
  ["Take time out for others.", "A", "+"],
  ["Shirk my duties.", "C", "-"],
  ["Have frequent mood swings.", "S", "-"],
  ["Use difficult words.", "O", "+"],
  ["Don't mind being the center of attention.", "E", "+"],
  ["Feel others' emotions.", "A", "+"],
  ["Follow a schedule.", "C", "+"],
  ["Get irritated easily.", "S", "-"],
  ["Spend time reflecting on things.", "O", "+"],
  ["Am quiet around strangers.", "E", "-"],
  ["Make people feel at ease.", "A", "+"],
  ["Am exacting in my work.", "C", "+"],
  ["Often feel blue.", "S", "-"],
  ["Am full of ideas.", "O", "+"],
];

/** Item id of item i (0-based): "q1" … "q50" */
export const itemId = (i: number) => `q${i + 1}`;

/** "Am the life of the party." → "I am the life of the party." (display only; the stored text stays IPIP's) */
export const asI = (text: string) => `I ${text[0].toLowerCase()}${text.slice(1)}`;

// "What does this mean?" hints (items 10, 20, 38, 48), in the spec's words
const ABSTRACT = "Abstract ideas are ideas you can't see or touch, like justice or infinity.";
export const HINTS: Record<number, string> = {
  10: ABSTRACT,
  20: ABSTRACT,
  38: "Shirk means avoid doing.",
  48: "Exacting means very careful and strict about quality.",
};

export const INSTRUCTIONS =
  "Read each statement and pick how well it describes you as you usually are now — not how you wish to be. There are no right or wrong answers.";

const screens: Screen[] = ITEMS.map(([text], i) => ({
  kind: "scale",
  id: itemId(i),
  part: 0,
  text,
  display: asI(text),
  scale: IPIP_SCALE,
  ...(HINTS[i + 1] ? { hint: HINTS[i + 1] } : {}),
}));

export const PERSONALITY_DEF: TestDef = {
  slug: PERSONALITY_SLUG,
  version: VERSION,
  title: "Personality test",
  parts: [{ title: "How you usually are", prompt: "How well does this describe you?" }],
  screens,
};

/** Class level chosen on the intro page (Class 9 and above, graduates too) */
export const PERSONALITY_LEVELS: [string, string][] = [
  ["9-10", "Class 9–10"],
  ["11-12", "Class 11–12"],
  ["grad", "Graduate"],
];

export type Band = "Higher" | "Middle" | "Lower";

/** Result text, one line per band (spec table) */
export const RESULT_TEXT: Record<FactorKey, Record<Band, string>> = {
  E: {
    Higher: "You get energy from being with people and enjoy talking and leading groups.",
    Middle: "You enjoy people but also like quiet time — a mix of both.",
    Lower: "You get energy from quiet time and prefer small groups or working alone.",
  },
  A: {
    Higher: "You care a lot about others and like helping and working together.",
    Middle: "You can cooperate and also stand your ground when needed.",
    Lower: "You are direct and value your own judgement; you may prefer competing to cooperating.",
  },
  C: {
    Higher: "You like plans, order and finishing tasks on time.",
    Middle: "You can be organised when it matters, and flexible at other times.",
    Lower: "You prefer to stay flexible; schedules and checklists can help you with big goals.",
  },
  S: {
    Higher: "You usually stay calm and recover quickly from stress.",
    Middle: "You feel stress at times but mostly manage it.",
    Lower: "You may feel stress and worry often. That is common and manageable — talk to someone you trust; good routines help.",
  },
  O: {
    Higher: "You enjoy new ideas, imagining and thinking about how things work.",
    Middle: "You like some new ideas but also value the practical and familiar.",
    Lower: "You prefer the practical and concrete over abstract ideas.",
  },
};

// "How this can help you choose", for each Higher factor. A and C are the spec's examples, word for word; the spec
// gives no example for E, S and O, so those three lines are new (Claude Code, 9 Dec 2026) and wait for approval.
export const CAREER_TIPS: Record<FactorKey, string> = {
  A: "Helping roles such as nursing, teaching, counselling.",
  C: "Roles that reward precision such as accounts, pharmacy, engineering.",
  E: "Roles with a lot of contact with people, such as sales, teaching, hospitality or media.",
  S: "Roles where staying calm under pressure matters, such as healthcare, defence services or management.",
  O: "Roles built on ideas and curiosity, such as research, design, writing or architecture.",
};

export const ONE_INPUT =
  "Personality is one input — your interests (career test) and marks matter more for choosing a stream.";
export const SAFETY_LINE = "Talking it through with a counsellor can help";
export const CREDIT =
  "Personality items from the International Personality Item Pool (ipip.ori.org), a public-domain resource (Goldberg et al., 2006).";
export const DISCLAIMER =
  "This is a self-report questionnaire for self-understanding, not a clinical or diagnostic test. Scores use fixed bands, not comparisons with other Indian students.";
