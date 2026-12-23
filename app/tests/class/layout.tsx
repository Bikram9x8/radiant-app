import { notFound } from "next/navigation";
import { SHOW_CLASS_TESTS } from "@/lib/tests/switches";
import s from "@/components/career-test/career.module.css";

// The class tests (Class 5–10) are behind the NEXT_PUBLIC_SHOW_CLASS_TESTS switch (lib/tests/switches.ts, off; it stays
// off until the payment check exists): while it is off, every /tests/class route returns 404 and the hub shows no
// class picker. All users here are minors: no ads on these pages, results private, a parent's consent before saving.
export default function ClassTestsLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_CLASS_TESTS) notFound();
  return <div className={`${s.page} flex-1`}>{children}</div>;
}
