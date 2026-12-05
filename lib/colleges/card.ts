// What a college result card shows besides its name (pure, server and client): a monogram badge in OUR theme
// (never a college's real logo: there is no written logo permission) and small chips built ONLY from verified
// facts the college record already holds. Nothing is invented or worked out: no chip when a value is empty,
// and NAAC / NIRF chips only when the fact also has its official source.
import type { CollegeView } from "./types";

/** Badge colours: background and text. Every pair meets WCAG AA for normal text (checked: 5.2:1 to 14.4:1). */
export const BADGE_TONES = [
  { bg: "#0E766D", fg: "#FFFFFF" }, // teal
  { bg: "#0F2E33", fg: "#FFFFFF" }, // ink
  { bg: "#F97350", fg: "#0F2E33" }, // coral
  { bg: "#D5F5EF", fg: "#0B5C55" }, // teal tint
  { bg: "#FFE6DD", fg: "#8A2E12" }, // coral tint
] as const;

/** The same colour for a college every time: picked from its slug */
export function badgeTone(slug: string) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return BADGE_TONES[h % BADGE_TONES.length];
}

const SMALL_WORDS = /^(of|and|the|for|at|in|&)$/i;
const KEEP_WHOLE = new Set(["AIIMS"]);

/**
 * Monogram letters: the short name when its first word is an abbreviation ("CU", "LPU", "CEC" from
 * "CEC CGC Landran"), otherwise the initials of the name before any comma or bracket, up to three
 * ("Chitkara University, Punjab" -> "CU").
 */
export function monogram(c: Pick<CollegeView, "name" | "shortName">): string {
  // Badge text is at most 4 letters: cut at "&" ("DMC&H" -> "DMC"), and a longer abbreviation keeps its first
  // three ("PGIMER" -> "PGI", "IKGPTU" -> "IKG"). "AIIMS" is the one name kept whole: it is how everyone knows it.
  const first = (c.shortName?.trim().split(/\s+/)[0] ?? "").split("&")[0];
  if (/^[A-Z]{2,6}$/.test(first)) return first.length <= 4 || KEEP_WHOLE.has(first) ? first : first.slice(0, 3);
  const words = c.name
    .replace(/\(.*?\)/g, " ")
    .split(",")[0]
    .split(/[\s.]+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !SMALL_WORDS.test(w));
  return words
    .slice(0, 3)
    .map((w) => w[0].toUpperCase())
    .join("");
}

/** "NIRF #78 University" for a rank, "NIRF 101-150 Engineering" for a band (as stored, never re-worked) */
function nirfChip(c: CollegeView): string | null {
  if (!c.nirfRank || !c.src.nirf) return null;
  const rank = /^\d+$/.test(c.nirfRank.trim()) ? `#${c.nirfRank.trim()}` : c.nirfRank.trim();
  return ["NIRF", rank, c.nirfCategory].filter(Boolean).join(" ");
}

/** Chips for the card, in this order: type, NAAC, NIRF, number of verified courses. Empty values give no chip. */
export function collegeChips(c: CollegeView): string[] {
  const chips: (string | null)[] = [
    c.type?.trim() || null,
    c.naacGrade && c.src.naac ? `NAAC ${c.naacGrade}` : null,
    nirfChip(c),
    c.courses.length > 0 ? `${c.courses.length} ${c.courses.length === 1 ? "course" : "courses"}` : null,
  ];
  return chips.filter((x): x is string => !!x);
}
