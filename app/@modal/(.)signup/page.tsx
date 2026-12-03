import AuthModal from "@/components/auth/AuthModal";
import StudentSignupForm from "@/components/auth/StudentSignupForm";
import { safeReturnTo } from "@/lib/return-to";

// Opens /signup as a modal when navigating from inside the app
export default async function StudentSignupModal({ searchParams }: { searchParams: Promise<{ returnTo?: string; callbackUrl?: string }> }) {
  // returnTo: set by pages that want the user back; callbackUrl: set by middleware.ts when a page needs a login
  const { returnTo, callbackUrl } = await searchParams;
  return (
    <AuthModal label="Sign up" variant="signup">
      <StudentSignupForm returnTo={safeReturnTo(returnTo) ?? safeReturnTo(callbackUrl)} />
    </AuthModal>
  );
}
