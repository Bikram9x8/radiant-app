"use client";
import { useId, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PasswordField, authButton, authLink } from "@/components/AuthLayout";
import { CheckedField, emailProblem } from "@/components/auth/fields";
import AuthLink from "@/components/auth/AuthLink";
import GoogleButton from "@/components/auth/GoogleButton";
import { useToast } from "@/components/Toast";
import { safeReturnTo, withReturnTo } from "@/lib/return-to";

// A message for the login page's ?error= (set by NextAuth after a Google sign-in that didn't go through)
function googleError(code: string | null): string {
  if (!code) return "";
  if (code === "UseEmailLogin") return "This email has a company or admin account. Please log in with your email and password.";
  return "Google sign-in didn't work. Please try again, or log in with your email and password.";
}

// returnTo: the page to go back to after login (a page that asked for it, the page the header's "Log in"
// was clicked on, or middleware's callbackUrl). Without one, students go to the homepage and other roles
// (admin, company) to /dashboard as before.
export default function LoginForm({
  returnTo: rawReturnTo = null,
  error: errorCode = null,
}: {
  returnTo?: string | null;
  error?: string | null;
}) {
  const returnTo = safeReturnTo(rawReturnTo);
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState(() => googleError(errorCode));
  const [loading, setLoading] = useState(false);
  const uid = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await signIn("credentials", { redirect: false, email: form.email, password: form.password });
    setLoading(false);
    if (res?.error) {
      setError("Invalid email or password");
      showToast("Invalid email or password", "error");
    } else if (returnTo) {
      // Full load: closes the modal and shows the page fresh with the new session
      window.location.assign(returnTo);
    } else {
      const session = await getSession();
      router.push(session?.user?.role === "STUDENT" ? "/" : "/dashboard");
      router.refresh();
    }
  }

  return (
    <>
      <h1 className="font-display text-[34px] leading-[0.95] font-extrabold uppercase text-ink">
        Welcome <span className="font-serif font-normal normal-case italic text-teal">back</span>
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted">Log in to continue learning.</p>
      <GoogleButton returnTo={returnTo} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <CheckedField id={`${uid}-login-email`} label="Email" value={form.email} problem={emailProblem(form.email)}>
          {(control) => (
            <input
              {...control}
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          )}
        </CheckedField>
        <PasswordField
          id={`${uid}-login-password`}
          autoComplete="current-password"
          value={form.password}
          onChange={(password) => setForm({ ...form, password })}
        />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className={`${authButton} mt-2`}>
          {loading ? "Logging in..." : "Log in"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <AuthLink href={withReturnTo("/signup", returnTo)} className={authLink}>
          Create a free account
        </AuthLink>
      </p>
    </>
  );
}
