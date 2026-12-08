import { notFound } from "next/navigation";
import { SHOW_STUDY_HABITS } from "@/lib/tests/switches";
import s from "@/components/career-test/career.module.css";

// Behind the NEXT_PUBLIC_SHOW_STUDY_HABITS switch (lib/tests/switches.ts, off by default): while it is off, every
// /tests/study-habits route returns 404 and the hub shows "Coming soon". While it is on, middleware.ts asks for a
// login. No ads on these pages.
export default function StudyHabitsLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_STUDY_HABITS) notFound();
  return <div className={`${s.page} flex-1`}>{children}</div>;
}
