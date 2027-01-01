import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in | UrNextMove",
  description: "Log in to your UrNextMove account.",
  robots: { index: false, follow: true },
};

import AuthLayout from "@/components/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";
import { safeReturnTo } from "@/lib/return-to";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ returnTo?: string; callbackUrl?: string; error?: string }> }) {
  // returnTo: set by pages that want the user back; callbackUrl: set by middleware.ts when a page needs a login
  const { returnTo, callbackUrl, error } = await searchParams;
  return (
    <AuthLayout variant="login">
      <LoginForm returnTo={safeReturnTo(returnTo) ?? safeReturnTo(callbackUrl)} error={error?.slice(0, 40) ?? null} />
    </AuthLayout>
  );
}
