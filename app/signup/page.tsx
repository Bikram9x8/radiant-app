import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign up free | Radiant Educations",
  description: "Create a free Radiant Educations student account.",
  robots: { index: false, follow: true },
};

import AuthLayout from "@/components/AuthLayout";
import StudentSignupForm from "@/components/auth/StudentSignupForm";
import { safeReturnTo } from "@/lib/return-to";

export default async function StudentSignup({ searchParams }: { searchParams: Promise<{ returnTo?: string; callbackUrl?: string }> }) {
  // returnTo: set by pages that want the user back; callbackUrl: set by middleware.ts when a page needs a login
  const { returnTo, callbackUrl } = await searchParams;
  return (
    <AuthLayout variant="signup">
      <StudentSignupForm returnTo={safeReturnTo(returnTo) ?? safeReturnTo(callbackUrl)} />
    </AuthLayout>
  );
}
