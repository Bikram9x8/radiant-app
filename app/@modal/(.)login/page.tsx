import AuthModal from "@/components/auth/AuthModal";
import LoginForm from "@/components/auth/LoginForm";
import { safeReturnTo } from "@/lib/return-to";

// Opens /login as a modal when navigating from inside the app
export default async function LoginModal({ searchParams }: { searchParams: Promise<{ returnTo?: string; callbackUrl?: string }> }) {
  // returnTo: set by pages that want the user back; callbackUrl: set by middleware.ts when a page needs a login
  const { returnTo, callbackUrl } = await searchParams;
  return (
    <AuthModal label="Log in" variant="login">
      <LoginForm returnTo={safeReturnTo(returnTo) ?? safeReturnTo(callbackUrl)} />
    </AuthModal>
  );
}
