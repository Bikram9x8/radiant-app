"use client";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { PasswordField, authButton, authLink } from "@/components/AuthLayout";
import { CheckedField, emailProblem, PASSWORD_MIN } from "@/components/auth/fields";
import AuthLink from "@/components/auth/AuthLink";
import { useToast } from "@/components/Toast";

export default function CompanySignupForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState({ companyName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const uid = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, role: "COMPANY" }),
    });
    setLoading(false);
    if (res.ok) {
      showToast("Account created — pending admin approval!");
      router.push("/login");
    } else {
      const data = await res.json();
      setError(data.error || "Something went wrong");
    }
  }

  return (
    <>
      <h1 className="font-display text-[34px] leading-[0.95] font-extrabold uppercase text-ink">
        Create a <span className="font-serif font-normal normal-case italic text-teal">company</span> account
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted">It only takes a minute to get started.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <p className="rounded-xl border border-[#f5e3a3] bg-(--tint-sand) px-4 py-3 text-sm text-[#7c4a03]">
          Company accounts are checked by our team before you can post.
        </p>
        <CheckedField id={`${uid}-signup-companyName`} label="Company name" value={form.companyName} problem={form.companyName.trim() ? "" : "Enter your company name"}>
          {(control) => (
            <input
              {...control}
              type="text"
              autoComplete="organization"
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
              required
            />
          )}
        </CheckedField>
        <CheckedField id={`${uid}-signup-email`} label="Email" value={form.email} problem={emailProblem(form.email)}>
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
          id={`${uid}-signup-password`}
          autoComplete="new-password"
          value={form.password}
          onChange={(password) => setForm({ ...form, password })}
          minLength={PASSWORD_MIN}
        />
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className={`${authButton} mt-2`}>
          {loading ? "Creating account..." : "Sign up"}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <AuthLink href="/login" className={authLink}>
          Log in
        </AuthLink>
      </p>
      <p className="mt-2 text-center text-sm text-muted">
        <AuthLink href="/signup" className={`${authLink} inline-flex min-h-11 items-center`}>
          Student? Create a student account
        </AuthLink>
      </p>
    </>
  );
}
