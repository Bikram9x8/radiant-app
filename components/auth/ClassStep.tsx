"use client";
import { useId, useState } from "react";
import { authButton } from "@/components/AuthLayout";
import { CheckedField } from "@/components/auth/fields";
import { CLASS_LEVELS } from "@/lib/student-class";

// The one question after a first Google sign-in (app/welcome/page.tsx). Saved to the student's own profile.
export default function ClassStep({ returnTo }: { returnTo: string | null }) {
  const [classLevel, setClassLevel] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const uid = useId();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/profile/class", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classLevel }),
    });
    setLoading(false);
    if (res.ok) {
      // Full load, so the page opens fresh with the new session
      window.location.assign(returnTo ?? "/");
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong");
    }
  }

  return (
    <>
      <h1 className="font-display text-[34px] leading-[0.95] font-extrabold uppercase text-ink">
        One <span className="font-serif font-normal normal-case italic text-teal">quick</span> question
      </h1>
      <p className="mt-1 mb-6 text-sm text-muted">It helps us show you the right colleges, exams and tests.</p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <CheckedField id={`${uid}-classLevel`} label="Which class are you in?" value={classLevel} problem={""}>
          {(control) => (
            <select
              {...control}
              value={classLevel}
              onChange={(e) => setClassLevel(e.target.value)}
              required
            >
              <option value="" disabled>
                Choose one
              </option>
              {CLASS_LEVELS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          )}
        </CheckedField>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className={`${authButton} mt-2`}>
          {loading ? "Saving..." : "Continue"}
        </button>
      </form>
    </>
  );
}
