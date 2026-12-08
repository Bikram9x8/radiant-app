"use client";

import { useSearchParams } from "next/navigation";

// Known reasons a page can send people to /contact with (?reason=…); anything else shows nothing.
// "career-test": the career test's "Book a free counselling call" button; "stream-selector", "personality",
// "study-habits": the "Talk to a counsellor" buttons of the /tests results. Read in the browser, so
// /contact itself stays a static page. Inline styles on purpose: new Tailwind classes or a CSS file would
// change the site-wide stylesheet even while the career test is switched off.
const REASONS: Record<string, string> = {
  "career-test": "Career test counselling",
  // The stream selector's "Talk to a counsellor" button (/tests/stream-selector/result)
  "stream-selector": "Stream selector counselling",
  // The personality and study habits results (/tests/personality/result, /tests/study-habits/result)
  personality: "Personality test counselling",
  "study-habits": "Study habits counselling",
};

export default function ContactReason() {
  const key = useSearchParams().get("reason");
  const reason = key ? REASONS[key] : undefined;
  if (!reason) return null;
  return (
    <p
      style={{
        margin: "0 0 24px",
        padding: "12px 16px",
        border: "1px solid var(--line)",
        borderRadius: 12,
        background: "#ffffff",
        color: "var(--ink)",
      }}
    >
      <strong>Reason:</strong> {reason}.{" "}
      <a
        href={`mailto:radiantedu1@gmail.com?subject=${encodeURIComponent(reason)}`}
        style={{ color: "var(--teal-dark)", fontWeight: 700, textDecoration: "underline" }}
      >
        Email us about it
      </a>{" "}
      or call, and we&apos;ll set up a free call.
    </p>
  );
}
