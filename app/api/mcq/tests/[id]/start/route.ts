import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getTestLayout, signStartToken } from "@/lib/mcq";
import { newSeed } from "@/lib/mcq-shuffle";

// Start a published test: returns a signed start token and this attempt's layout (question order and each question's
// option order, from a new random seed kept inside the token). Writes nothing (guests and abandoned tests leave no
// trace). The layout holds no answers.
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const test = await prisma.mcqTest.findFirst({ where: { id, isPublished: true }, select: { id: true } });
  if (!test) {
    return NextResponse.json({ error: "This test isn't available." }, { status: 404 });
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
