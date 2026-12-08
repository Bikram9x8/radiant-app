import { notFound } from "next/navigation";
import { SHOW_PERSONALITY } from "@/lib/tests/switches";
import s from "@/components/career-test/career.module.css";

// Behind the NEXT_PUBLIC_SHOW_PERSONALITY switch (lib/tests/switches.ts, off by default): while it is off, every
// /tests/personality route returns 404 and the hub shows "Coming soon". While it is on, middleware.ts asks for a
// login. No ads on these pages.
export default function PersonalityLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_PERSONALITY) notFound();
  return <div className={`${s.page} flex-1`}>{children}</div>;
}
