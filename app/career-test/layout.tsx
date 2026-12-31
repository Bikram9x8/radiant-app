import { notFound } from "next/navigation";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import s from "@/components/career-test/career.module.css";

// The career test is behind the NEXT_PUBLIC_SHOW_CAREER_TEST switch (lib/features.ts, off by default):
// while it is off, every /career-test route returns 404. While it is on, it is open to
// everyone; only saving a result needs an account.
export default function CareerTestLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_CAREER_TEST) notFound();
  return <div className={`${s.page} flex-1`}>{children}</div>;
}
