import type { Metadata } from "next";
import Link from "next/link";
import { absoluteUrl, fitTitle, SITE_NAME } from "@/lib/site";
import { notFound } from "next/navigation";
import type { CourseNode } from "@prisma/client";
import {
  IconBooks,
  IconNotebook,
  IconClipboardCheck,
  IconFileText,
  IconHelpCircle,
  IconHistory,
  IconBulb,
} from "@tabler/icons-react";
import { prisma } from "@/lib/prisma";
import { hideUnpublishedAptitude } from "@/lib/tests/aptitude";
import {
  INTERNSHIPS_ROOT_SLUG,
  INTERNSHIPS_STAGE_SLUG,
  NON_POSTABLE_INTERNSHIP_SLUGS,
  getOpenInternshipsForSubcategory,
} from "@/lib/internships";
import ViewTracker from "@/components/ViewTracker";
import { SubjectArt } from "@/components/Illustrations";
import AdSlot, { ADS_ENABLED } from "@/components/AdSlot";
import s from "@/components/school/school.module.css";
import ComingSoon from "@/components/ComingSoon";
import { SHOW_SCHOOL } from "@/lib/features";

// Option B pastels (backgrounds only; text stays ink for contrast)
const PASTELS = [
  "bg-(--hp-lavender)",
  "bg-(--hp-sky)",
  "bg-(--hp-mint)",
  "bg-(--hp-coral)",
  "bg-(--hp-pink)",
  "bg-(--hp-yellow)",
];

const SCHOOL_SLUGS = ["cbse", "icse"];

// Order of the six options on a school chapter page
const SCHOOL_CHAPTER_TYPES = ["NOTES", "SOLUTION", "MCQ_TEST", "TEST", "DPP", "PYQ"];

const CONTENT_LABELS: Record<string, string> = {
  NOTES: "Notes",
  SOLUTION: "Solutions",
  TEST: "Tests",
  MCQ_TEST: "MCQ Tests",
  PYQ: "PYQ",
  DPP: "DPP",
  MOCK_TEST: "Mock Tests",
  LESSON: "Lessons",
  VIDEO: "Videos",
};

const SCHOOL_LABELS: Record<string, string> = {
  SOLUTION: "NCERT Solutions",
  TEST: "Chapter Tests",
  PYQ: "PYQs",
};

// The 7 cards on a school class page
const CLASS_SECTIONS = [
  { slug: "subjects", label: "Subjects", text: "Browse every subject and its chapters.", type: null, Icon: IconBooks },
  { slug: "study-material", label: "Study Material", text: "Notes and reference material for the class.", type: "STUDY_MATERIAL", Icon: IconNotebook },
  { slug: "practice-tests", label: "Practice & Tests", text: "Practice sets and full-length tests.", type: "PRACTICE_TEST", Icon: IconClipboardCheck },
  { slug: "sample-papers", label: "Sample Papers", text: "Board-pattern sample papers with solutions.", type: "SAMPLE_PAPER", Icon: IconFileText },
  { slug: "important-questions", label: "Important Questions", text: "Questions most likely to be asked.", type: "IMPORTANT_QUESTIONS", Icon: IconHelpCircle },
  { slug: "previous-year-papers", label: "Previous Year Papers", text: "Past board papers to practise with.", type: "PREVIOUS_YEAR_PAPER", Icon: IconHistory },
  { slug: "revision-notes", label: "Revision Notes", text: "Quick notes for last-minute revision.", type: "REVISION_NOTES", Icon: IconBulb },
];

// Title from the course name ("Law Internships – Internships | Radiant Educations"). While nothing in
// this part of the tree has an approved post yet, the page only says "Coming soon": it stays online
// but is not indexed (read-only lookups; nothing is changed or deleted).
export async function generateMetadata({ params }: { params: Promise<{ slug?: string[] }> }): Promise<Metadata> {
  const { slug = [] } = await params;
  const trail: CourseNode[] = [];
  let parentId: string | null = null;
  for (const s of slug) {
    const node: CourseNode | null = await prisma.courseNode.findFirst({ where: { parentId, slug: s, isActive: true } });
    if (!node) return { title: `Not found | ${SITE_NAME}`, robots: { index: false } };
    trail.push(node);
    parentId = node.id;
  }
  const current = trail[trail.length - 1];
  const parent = trail[trail.length - 2];
  if (!current) return { title: `All courses | ${SITE_NAME}`, robots: { index: false, follow: true } };

  // Every node in this part of the tree (a few dozen at most), then any approved post linked to one
  const ids = [current.id];
  for (let level = [current.id], depth = 0; level.length && depth < 6; depth++) {
    const kids = await prisma.courseNode.findMany({ where: { parentId: { in: level }, isActive: true }, select: { id: true } });
    level = kids.map((k) => k.id);
    ids.push(...level);
  }
  const posts = await prisma.opportunity.count({ where: { courseNodeId: { in: ids }, status: "APPROVED" } });

  const title = fitTitle(
    parent ? `${current.name} – ${parent.name} | ${SITE_NAME}` : `${current.name} | ${SITE_NAME}`,
    `${current.name} | ${SITE_NAME}`,
    current.name,
  );
  const description = `${current.name}${parent ? ` (${parent.name})` : ""}: guides, tests and study material on Radiant Educations.`;
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl("/courses/" + slug.join("/")) },
    ...(posts === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function CoursePage({
  params,
  searchParams,
}: {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<{ section?: string }>;
}) {
  const { slug = [] } = await params;
  const { section } = await searchParams;

  // Walk down the tree one slug at a time
  const trail: CourseNode[] = [];
  let parentId: string | null = null;
  for (const s of slug) {
    const node: CourseNode | null = await prisma.courseNode.findFirst({
      where: { parentId, slug: s, isActive: true },
    });
    if (!node) notFound();
    trail.push(node);
    parentId = node.id;
  }

  const current = trail.length > 0 ? trail[trail.length - 1] : null;
  const root = trail.length > 0 ? trail[0] : null;

  const allChildren = await prisma.courseNode.findMany({
    where: { parentId: current ? current.id : null, isActive: true },
    orderBy: { position: "asc" },
  });
  // The aptitude practice chapter (Competitive › Aptitude practice) stays active for its practice tests, but its card
  // is hidden here until at least one aptitude test is published
  const children = await hideUnpublishedAptitude(allChildren, current);

  const isSchool = !!root && SCHOOL_SLUGS.includes(root.slug);
  const isChapter = current?.kind === "CHAPTER";
  const isClassPage = false; // class pages go straight to subjects
  const activeSection = isClassPage ? CLASS_SECTIONS.find((s) => s.slug === section) : undefined;

  // Posts (solutions, tests...) linked to this chapter
  const chapterPosts =
    current && isChapter
      ? await prisma.opportunity.findMany({
          where: { courseNodeId: current.id, status: "APPROVED" },
          orderBy: { createdAt: "asc" },
          select: { id: true, title: true, contentType: true },
        })
      : [];

  // Posts linked to this class for one of the class cards (Sample Papers etc.)
  const classPosts =
    current && activeSection && activeSection.type
      ? await prisma.opportunity.findMany({
          where: { courseNodeId: current.id, contentType: activeSection.type, status: "APPROVED" },
          orderBy: { createdAt: "desc" },
          select: { id: true, title: true },
        })
      : [];

  // Internship subcategory page: higher-education > LEVEL > internships > SUBJECT (not a guide page)
  const isInternshipPage =
    trail.length === 4 &&
    trail[0].kind === "COURSE" &&
    trail[0].slug === INTERNSHIPS_ROOT_SLUG &&
    trail[1].kind === "LEVEL" &&
    trail[2].kind === "STAGE" &&
    trail[2].slug === INTERNSHIPS_STAGE_SLUG &&
    trail[3].kind === "SUBJECT" &&
    !NON_POSTABLE_INTERNSHIP_SLUGS.includes(trail[3].slug);

  const internships = isInternshipPage ? await getOpenInternshipsForSubcategory(trail[3].slug) : [];

  const basePath = "/courses/" + slug.join("/");
  const chaptersMode = children.length > 0 && children[0].kind === "CHAPTER";
  const title = current ? current.name : "All courses";
  // Back link for "Coming soon": the breadcrumb's parent (the current page when a class card is open)
  const parentLink = activeSection
    ? { href: basePath, label: title }
    : trail.length >= 2
      ? { href: "/courses/" + slug.slice(0, -1).join("/"), label: trail[trail.length - 2].name }
      : trail.length === 1
        ? SHOW_SCHOOL
          ? { href: "/courses", label: "Courses" }
          : { href: "/higher", label: "Higher Education" } // /courses redirects while School is off
        : undefined;

  const contentTypes = isSchool
    ? SCHOOL_CHAPTER_TYPES
    : root && root.contentTypes.length > 0
      ? root.contentTypes
      : ["NOTES", "SOLUTION", "TEST", "MCQ_TEST", "PYQ", "DPP"];

  const labelFor = (t: string) => (isSchool && SCHOOL_LABELS[t]) || CONTENT_LABELS[t] || t;

  return (
    <div className={`${s.page} flex-1`}>
      {current && <ViewTracker courseNodeId={current.id} />}

      {/* Ad banner: only once a real ad exists (components/AdSlot.tsx) */}
      {ADS_ENABLED && (
        <div className="mx-auto max-w-[1200px] px-4 pt-4 sm:px-8">
          <AdSlot label="728 × 90 banner space" className="h-[90px] max-w-[728px]" />
        </div>
      )}

      <div className="mx-auto max-w-[1200px] px-4 pt-6 pb-14 sm:px-8 md:pt-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className={`${s.crumbs} flex flex-wrap items-center gap-x-2 text-[15px] font-bold text-(--hp-muted)`}
        >
          <Link href="/" className="inline-flex min-h-11 items-center">Home</Link>
          {/* "Courses" (/courses) only while School Education is on; otherwise it just redirects */}
          {SHOW_SCHOOL && (
            <>
              <span aria-hidden="true">/</span>
              <Link href="/courses" className="inline-flex min-h-11 items-center">Courses</Link>
            </>
          )}
          {trail.map((n, i) => (
            <span key={n.id} className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              {i === trail.length - 1 && !activeSection ? (
                <span aria-current="page" className="text-(--hp-ink)">{n.name}</span>
              ) : (
                <Link href={"/courses/" + slug.slice(0, i + 1).join("/")} className="inline-flex min-h-11 items-center">
                  {n.name}
                </Link>
              )}
            </span>
          ))}
          {activeSection && (
            <span className="flex items-center gap-2">
              <span aria-hidden="true">/</span>
              <span aria-current="page" className="text-(--hp-ink)">{activeSection.label}</span>
            </span>
          )}
        </nav>

        <h1 className={`${s.display} mt-2 text-[34px] leading-[1.12] font-bold sm:text-[42px] md:text-[52px]`}>
          {activeSection ? `${title}: ${activeSection.label}` : title}
        </h1>
        {current?.bookName && (
          <p className="mt-3 inline-flex rounded-full border border-(--line) bg-(--hp-butter) px-4 py-1.5 text-[15px] font-bold">
            Book: {current.bookName}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-start gap-8">
          <div className="min-w-0 flex-1 basis-[300px] sm:basis-[480px]">
            {/* ---------- School class page: the 7 cards ---------- */}
            {isClassPage && !activeSection && (
              <div className="grid gap-5 sm:grid-cols-2">
                {CLASS_SECTIONS.map((sec, i) => (
                  <Link key={sec.slug} href={`${basePath}?section=${sec.slug}`} className={`${s.press} [--radius:18px]`}>
                    <span className={`${s.face} ${PASTELS[i % PASTELS.length]} flex-col p-6`}>
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-(--line) bg-white">
                        <sec.Icon size={26} stroke={2} aria-hidden="true" />
                      </span>
                      <span className={`${s.display} mt-4 block text-2xl font-bold`}>{sec.label}</span>
                      <span className="mt-1.5 block text-[15px] font-semibold">{sec.text}</span>
                      <span className="mt-4 inline-flex h-11 items-center self-start rounded-full bg-(--hp-ink) px-5 font-extrabold text-white">
                        Open →
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            )}

            {/* ---------- School class page: a chosen card ---------- */}
            {isClassPage && activeSection && (
              <div>
                <Link
                  href={basePath}
                  className="inline-flex min-h-11 items-center text-[15px] font-extrabold text-(--hp-link) underline-offset-4 hover:underline"
                >
                  ← Back to {title}
                </Link>

                {activeSection.slug === "subjects" ? (
                  children.length === 0 ? (
                    <div className="mt-5">
                      <ComingSoon back={parentLink} />
                    </div>
                  ) : (
                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5">
                      {children.map((c, i) => (
                        <Link key={c.id} href={`${basePath}/${c.slug}`} className={`${s.press} [--radius:18px]`}>
                          <span className={`${s.face} ${PASTELS[i % PASTELS.length]} min-h-[120px] flex-col p-5`}>
                            <span className={`${s.display} block text-xl leading-tight font-bold break-words sm:text-[22px]`}>
                              {c.name}
                            </span>
                            <span className="mt-auto block pt-3 text-sm font-extrabold">Open →</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )
                ) : classPosts.length === 0 ? (
                  <div className="mt-5">
                    <ComingSoon back={parentLink} />
                  </div>
                ) : (
                  <div className={`${s.listCard} mt-5`}>
                    {classPosts.map((p) => (
                      <Link key={p.id} href={`/opportunities/${p.id}`} className={s.row}>
                        <span className="min-w-0 break-words">{p.title}</span>
                        <span aria-hidden="true" className={s.rowArrow}>→</span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ---------- Chapter page: one section per content type ---------- */}
            {isChapter && (
              <div className="space-y-6">
                {contentTypes.map((t, i) => {
                  const posts = chapterPosts.filter((p) => p.contentType === t);
                  return (
                    <section key={t} className={s.listCard} aria-label={labelFor(t)}>
                      <div
                        className={`flex min-h-14 items-center justify-between gap-3 border-b border-(--line) px-5 py-3 ${PASTELS[i % PASTELS.length]}`}
                      >
                        <h2 className={`${s.display} m-0 text-[22px] font-bold`}>{labelFor(t)}</h2>
                        {posts.length > 0 && (
                          <span className="inline-flex min-w-8 justify-center rounded-full border border-(--line) bg-white px-2.5 py-0.5 text-sm font-extrabold">
                            {posts.length}
                          </span>
                        )}
                      </div>
                      {posts.length === 0 ? (
                        <p className="m-0 px-5 py-4">
                          <ComingSoon size="inline" />
                        </p>
                      ) : (
                        <div>
                          {posts.map((p) => (
                            <Link key={p.id} href={`/opportunities/${p.id}`} className={s.row}>
                              <span className="min-w-0 text-[17px] break-words">{p.title}</span>
                              <span aria-hidden="true" className={s.rowArrow}>→</span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            {/* ---------- Chapters list ---------- */}
            {!isChapter && !isClassPage && chaptersMode && (
              <div className={s.listCard}>
                {children.map((c) => (
                  <Link key={c.id} href={`${basePath}/${c.slug}`} className={s.row}>
                    <span
                      className={`${s.display} flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-(--line) bg-(--hp-yellow) text-base font-bold`}
                    >
                      {c.chapterNo}
                    </span>
                    <span className="min-w-0 text-[17px] break-words">{c.name}</span>
                    <span aria-hidden="true" className={s.rowArrow}>→</span>
                  </Link>
                ))}
              </div>
            )}

            {/* ---------- Tiles for courses, stages, subjects ---------- */}
            {!isChapter && !isClassPage && !chaptersMode && children.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5">
                {children.map((c, i) => (
                  <Link
                    key={c.id}
                    href={`${basePath === "/courses/" ? "/courses" : basePath}/${c.slug}`}
                    className={`${s.press} [--radius:18px]`}
                  >
                    <span className={`${s.face} ${PASTELS[i % PASTELS.length]} min-h-[120px] flex-col p-4 sm:p-5`}>
                      {isSchool && c.kind === "SUBJECT" && (
                        <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-(--line) bg-white">
                          <SubjectArt name={c.name} className="h-9 w-9" />
                        </span>
                      )}
                      <span className={`${s.display} block text-xl leading-tight font-bold break-words sm:text-[22px]`}>
                        {c.name}
                      </span>
                      <span className="mt-auto block pt-3 text-sm font-extrabold">Open →</span>
                    </span>
                  </Link>
                ))}
              </div>
            )}
            {/* ---------- Internship subcategory: open internships ---------- */}
            {isInternshipPage &&
              (internships.length === 0 ? (
                <ComingSoon back={parentLink} />
              ) : (
                <div>
                  <p className="text-[15px] font-bold text-(--hp-muted)">
                    {internships.length} open internship{internships.length === 1 ? "" : "s"}
                  </p>
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    {internships.map((p, i) => (
                      <Link
                        key={p.id}
                        href={`/opportunities/${p.id}?level=${trail[1].slug}`}
                        className={`${s.press} [--radius:18px]`}
                      >
                        <span className={`${s.face} ${PASTELS[i % PASTELS.length]} flex-col p-5`}>
                          <span className={`${s.cardTitle} block text-lg leading-snug break-words`}>{p.title}</span>
                          <span className="mt-1 block text-[15px] font-semibold">{p.company.companyName}</span>
                          <span className="mt-3 flex flex-wrap gap-2 text-[13px] font-bold">
                            {p.duration && (
                              <span className="rounded-full border border-(--line) bg-white px-2.5 py-0.5">⏱ {p.duration}</span>
                            )}
                            {p.stipendOrPrize && (
                              <span className="rounded-full border border-(--line) bg-white px-2.5 py-0.5">₹ {p.stipendOrPrize}</span>
                            )}
                            <span className="rounded-full border border-(--line) bg-white px-2.5 py-0.5">
                              📍 {p.location ? `${p.location} · ${p.mode}` : p.mode}
                            </span>
                          </span>
                          <span className="mt-3 block text-sm font-extrabold">
                            Apply by{" "}
                            {p.applyDeadline.toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              timeZone: "Asia/Kolkata",
                            })}{" "}
                            →
                          </span>
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

            {/* ---------- Nothing here yet ---------- */}
            {!isChapter && !isClassPage && !isInternshipPage && children.length === 0 && (
              <ComingSoon back={parentLink} />
            )}
          </div>

          {/* Side ad box: only once a real ad exists; without it the content takes the full width */}
          {ADS_ENABLED && (
            <div className="w-full shrink-0 sm:w-[300px]">
              <AdSlot label="300 × 250 box space" className="h-[250px] max-w-full" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}