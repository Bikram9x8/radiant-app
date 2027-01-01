import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isClassLevel } from "@/lib/student-class";

// Saves "Which class are you in?" (the /welcome step) on the logged-in student's own profile only
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.role !== "STUDENT") {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const classLevel = body?.classLevel;
  if (!isClassLevel(classLevel)) {
    return NextResponse.json({ error: "Please choose which class you are in" }, { status: 400 });
  }

  const { count } = await prisma.studentProfile.updateMany({ where: { userId: session.user.id }, data: { classLevel } });
  if (count === 0) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
