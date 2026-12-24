import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMcqViewer, getTestLayout, signStartToken } from "@/lib/mcq";
import { newSeed } from "@/lib/mcq-shuffle";
import { classBandOfTest, visibleTestWhere } from "@/lib/tests/class-tests/server";
import { hasVerifiedParentConsent } from "@/lib/tests/parent-consent";

// Start a published test: returns a signed start token and this attempt's layout (question order and each question's
// option order, from a new random seed kept inside the token). Writes nothing (guests and abandoned tests leave no
// trace). The layout holds no answers.
// A class test (Class 5–10) starts only while the class tests are open, for a logged-in student whose parent has
// consented (lib/tests/parent-consent.ts): every class-test user is a minor and their attempt is saved.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const test = await prisma.mcqTest.findFirst({ where: { id, isPublished: true, ...visibleTestWhere() }, select: { id: true } });
  if (!test) {
    return NextResponse.json({ error: "This test isn't available." }, { status: 404 });
  }

  if (await classBandOfTest(test.id)) {
    const viewer = await getMcqViewer();
    if (viewer.kind !== "student") {
      return NextResponse.json({ error: "Log in with your student account to take this test." }, { status: 403 });
    }
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id;
    if (!userId || !(await hasVerifiedParentConsent(userId))) {
      return NextResponse.json({ error: "A parent needs to agree before you take this test." }, { status: 403 });
    }
  }

  const now = new Date();
  const seed = newSeed();
  const layout = await getTestLayout(test.id, seed);
  return NextResponse.json({
    token: signStartToken(test.id, now, seed),
    layout: layout ?? [],
    startedAt: now.getTime(),
    serverNow: Date.now(), // lets the browser correct for a wrong phone clock
  });
}
