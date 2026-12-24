import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getMcqViewer, gradeSubmission, saveAttempt } from "@/lib/mcq";
import { classBandOfTest } from "@/lib/tests/class-tests/server";
import { hasVerifiedParentConsent } from "@/lib/tests/parent-consent";

// Submit answers: scored on the server. Only logged-in students' attempts are saved.
// The response includes the correct answers and explanations (never sent before submitting).
// A class test (Class 5–10) is only accepted from a student whose parent has consented (checked again here, as at the
// start), so a minor's attempt is never saved without that consent.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const graded = await gradeSubmission(id, await req.json().catch(() => null));
  if (!graded.ok) {
    return NextResponse.json({ error: graded.error }, { status: graded.status });
  }

  const { result, review, startedAt } = graded;
  const viewer = await getMcqViewer();
  if (await classBandOfTest(id)) {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (viewer.kind !== "student" || !userId || !(await hasVerifiedParentConsent(userId))) {
      return NextResponse.json({ error: "A parent needs to agree before this test can be submitted." }, { status: 403 });
    }
  }

  let saved = false;
  if (viewer.kind === "student") {
    await saveAttempt({
      studentId: viewer.studentId,
      testId: id,
      score: result.score,
      total: result.total,
      timeTakenSec: result.timeTakenSec,
      isLate: result.isLate,
      startedAt,
      results: result.results,
    });
    saved = true;
  }

  return NextResponse.json({
    score: result.score,
    total: result.total,
    timeTakenSec: result.timeTakenSec,
    isLate: result.isLate,
    saved,
    viewer: viewer.kind,
    review,
  });
}
