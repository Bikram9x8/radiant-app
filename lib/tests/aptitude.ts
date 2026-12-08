// Aptitude practice: four practice tests (Numerical, Logical, Verbal, Spatial) in the existing MCQ module, all in one
// chapter: Competitive › Aptitude practice (scripts/import-aptitude.ts). Only PUBLISHED tests are ever listed or linked.
// Server only (Prisma).
import { prisma } from "@/lib/prisma";
import { SHOW_APTITUDE } from "./switches";

export const APTITUDE_PATH = "/tests/aptitude";
export const APTITUDE_CHAPTER = { course: "competitive", slug: "aptitude-practice" } as const;

/** Score bands per set of 10 (data/tests/aptitude-bank.md): 8–10 Strong · 5–7 Average · 0–4 Needs practice */
export const APTITUDE_BANDS = [
  { min: 8, label: "Strong" },
  { min: 5, label: "Average" },
  { min: 0, label: "Needs practice" },
];

export type AptitudeSet = { id: string; title: string; description: string | null; timeLimitMin: number | null; questions: number };

/** The published aptitude tests, in the bank's order (Numerical, Logical, Verbal, Spatial); [] while the switch is off */
export async function publishedAptitudeTests(): Promise<AptitudeSet[]> {
  if (!SHOW_APTITUDE) return [];
  const tests = await prisma.mcqTest.findMany({
    where: {
      isPublished: true,
      chapter: { slug: APTITUDE_CHAPTER.slug, isActive: true, parent: { slug: APTITUDE_CHAPTER.course, parentId: null } },
    },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      timeLimitMin: true,
      _count: { select: { questions: { where: { question: { isActive: true } } } } },
    },
  });
  const order = ["Numerical", "Logical", "Verbal", "Spatial"];
  const rank = (title: string) => {
    const i = order.findIndex((w) => title.includes(w));
    return i < 0 ? order.length : i;
  };
  return tests
    .filter((t) => t._count.questions > 0)
    .sort((a, b) => rank(a.title) - rank(b.title))
    .map((t) => ({ id: t.id, title: t.title, description: t.description, timeLimitMin: t.timeLimitMin, questions: t._count.questions }));
}

/** Whether a chapter (from getMcqChapter) is the aptitude practice chapter */
export function isAptitudeChapter(chapter: { slug: string; trail: { slug: string }[] } | null): boolean {
  return !!chapter && chapter.slug === APTITUDE_CHAPTER.slug && chapter.trail.length === 1 && chapter.trail[0].slug === APTITUDE_CHAPTER.course;
}

/**
 * For the course pages: drops the aptitude practice chapter from a list of child nodes (on the Competitive page)
 * while none of its tests is published. The chapter itself stays active, so its practice tests keep working.
 */
export async function hideUnpublishedAptitude<T extends { id: string; slug: string; kind: string }>(
  nodes: T[],
  parent: { slug: string; parentId: string | null } | null,
): Promise<T[]> {
  if (!parent || parent.parentId !== null || parent.slug !== APTITUDE_CHAPTER.course) return nodes;
  const chapter = nodes.find((n) => n.slug === APTITUDE_CHAPTER.slug && n.kind === "CHAPTER");
  if (!chapter) return nodes;
  const published = await prisma.mcqTest.count({ where: { chapterId: chapter.id, isPublished: true } });
  return published > 0 ? nodes : nodes.filter((n) => n.id !== chapter.id);
}
