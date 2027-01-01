import type { Metadata } from "next";
import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import AuthLayout from "@/components/AuthLayout";
import ClassStep from "@/components/auth/ClassStep";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { safeReturnTo } from "@/lib/return-to";

export const metadata: Metadata = {
  title: "Welcome | UrNextMove",
  robots: { index: false, follow: false },
};

// Every "Continue with Google" lands here (components/auth/GoogleButton.tsx). A student with no class yet
// answers "Which class are you in?" once; everyone else goes straight on to returnTo.
export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ returnTo?: string }> }) {
  const { returnTo: rawReturnTo } = await searchParams;
  const returnTo = safeReturnTo(rawReturnTo);
  const session = await getServerSession(authOptions);
  const user = session?.user;

  if (!user) redirect("/login");
  if (user.role !== "STUDENT") redirect(returnTo ?? "/dashboard");

  const profile = await prisma.studentProfile.findUnique({ where: { userId: user.id }, select: { classLevel: true } });
  if (profile?.classLevel) redirect(returnTo ?? "/");

  return (
    <AuthLayout variant="signup">
      <ClassStep returnTo={returnTo} />
    </AuthLayout>
  );
}
