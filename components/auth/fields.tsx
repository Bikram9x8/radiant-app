"use client";

import { useState } from "react";
import { IconCheck, IconCircle } from "@tabler/icons-react";
import { authInput, authLabel } from "@/components/AuthLayout";

// Early feedback on the login and sign-up forms: a tick when a field looks right, a short message when it does not.
// It starts once the student has typed something and left the field, and then follows every change. It never blocks
// the form: the browser's and the server's own checks decide, exactly as before.

/** The minimum the sign-up forms ask for */
export const PASSWORD_MIN = 6;

/** "" when it looks like an email address (name@site.in) */
export const emailProblem = (v: string) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Check your email address");

type Control = {
  id: string;
  className: string;
  onBlur: () => void;
  "aria-describedby": string;
  "aria-invalid": true | undefined;
};

export function CheckedField({
  id,
  label,
  value,
  problem,
  children,
}: {
  id: string;
  label: string;
  value: string;
  /** What is wrong with the value, or "" */
  problem: string;
  children: (control: Control) => React.ReactNode;
}) {
  const [left, setLeft] = useState(false);
  const bad = left && !!problem;
  const good = left && !problem;

  return (
    <div className="relative">
      <div className="flex items-start justify-between">
        <label htmlFor={id} className={authLabel}>
          {label}
        </label>
        {good && <IconCheck size={20} stroke={2.75} className="text-teal" aria-hidden="true" />}
      </div>
      {children({
        id,
        className: bad ? `${authInput} !border-red-700` : authInput,
        // Leaving a field that was never filled in says nothing
        onBlur: () => {
          if (value) setLeft(true);
        },
        "aria-describedby": `${id}-msg`,
        "aria-invalid": bad || undefined,
      })}
      {/* In the gap under the field, so the form never moves (a moving button is easy to miss) */}
      <p id={`${id}-msg`} aria-live="polite" className="absolute left-0 top-full text-[13px] leading-5 font-semibold text-red-700">
        {bad && problem}
        {good && <span className="sr-only">Looks good</span>}
      </p>
    </div>
  );
}

/** The sign-up password's rule, ticked as soon as it is met */
export function PasswordRules({ id, value, min }: { id: string; value: string; min: number }) {
  const met = value.length >= min;
  return (
    <ul id={id} className="mt-1.5 text-[13px] leading-5">
      <li className={`flex items-center gap-1.5 ${met ? "font-semibold text-teal-dark" : "text-muted"}`}>
        {met ? <IconCheck size={16} stroke={2.75} aria-hidden="true" /> : <IconCircle size={16} aria-hidden="true" />}
        At least {min} characters
        <span className="sr-only" aria-live="polite">
          {met ? ": done" : ""}
        </span>
      </li>
    </ul>
  );
}
