import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getMcqChapter, getMcqViewer, getPublicTest } from "@/lib/mcq";
import { chapterLabel, chapterPath } from "@/lib/mcq-shared";
import { withReturnTo } from "@/lib/return-to";
import { APTITUDE_BANDS, APTITUDE_PATH, isAptitudeChapter } from "@/lib/tests/aptitude";
import { SHOW_APTITUDE } from "@/lib/tests/switches";
import { classBandOfChapter } from "@/lib/tests/class-tests/server";
import { CLASS_BAND_LABEL, CLASS_MCQ_BANDS, CLASS_MCQ_BANDS_OUT_OF, classPath } from "@/lib/tests/class-tests/shared";
import { hasVerifiedParentConsent } from "@/lib/tests/parent-consent";
import TestRunner from "./TestRunner";
import s from "@/components/career-test/career.module.css";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const test = await getPublicTest(id);
  return { title: test ? `${test.title} | UrNextMove` : "Test not available | UrNextMove" };
}

// Public: anyone can take a published test. Answers are never part of this page.
// Class tests (Class 5–10) are the exception: they exist only while the class tests are open (getPublicTest returns
// null otherwise), and only a logged-in student whose parent has consented can take one.
export default async function TakeTestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const test = await getPublicTest(id);

  // Unknown, unpublished or empty test: "not available" page (./not-found.tsx) with status 404
  if (!test || test.questions.length === 0) notFound();

  const [chapter, viewer, classBand] = await Promise.all([
    getMcqChapter(test.chapterId),
    getMcqViewer(),
    classBandOfChapter(test.chapterId),
  ]);

  if (classBand) {
    const back = { label: `${CLASS_BAND_LABEL[classBand]} tests`, path: classPath(classBand) };
    const session = viewer.kind === "student" ? await getServerSession(authOptions) : null;
    const consent = session?.user?.id ? await hasVerifiedParentConsent(session.user.id) : false;
    if (viewer.kind !== "student" || !consent) {
      return (
        <div className={`${s.page} flex-1`}>
          <div className={s.narrow}>
            <div className={s.notice}>
              <h1>{test.title}</h1>
              <p>
                {viewer.kind === "guest"
                  ? "Log in with your student account to take this test."
                  : viewer.kind === "other"
                    ? "Only student accounts can take this test."
                    : "A parent or guardian needs to agree before you take this test. They can do it on your class page."}
              </p>
              <div className={s.btnRow}>
                {viewer.kind === "guest" ? (
                  <Link href={withReturnTo("/login", `/tests/${test.id}`)} className={`${s.btn} ${s.btnMain}`}>
                    Log in
                  </Link>
                ) : null}
                <Link href={back.path} className={`${s.btn} ${viewer.kind === "guest" ? s.btnOut : s.btnMain}`}>
                  Go to {back.label}
                </Link>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return (
      <TestRunner
        test={{ id: test.id, title: test.title, description: test.description, timeLimitMin: test.timeLimitMin }}
        questions={test.questions}
        chapter={back}
        viewer={viewer.kind}
        bands={CLASS_MCQ_BANDS}
        bandsOutOf={CLASS_MCQ_BANDS_OUT_OF}
      />
    );
  }

  // Aptitude practice sets show their score band, and lead back to the aptitude list while it is switched on
  const aptitude = isAptitudeChapter(chapter);
  const back =
    aptitude && SHOW_APTITUDE
      ? { label: "Aptitude practice", path: APTITUDE_PATH }
      : chapter
        ? { label: chapterLabel(chapter), path: chapterPath(chapter) }
        : null;

  return (
    <TestRunner
      test={{ id: test.id, title: test.title, description: test.description, timeLimitMin: test.timeLimitMin }}
      questions={test.questions}
      chapter={back}
      viewer={viewer.kind}
      bands={aptitude ? APTITUDE_BANDS : undefined}
    />
  );
}
