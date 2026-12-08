import { notFound } from "next/navigation";
import { SHOW_STREAM_SELECTOR } from "@/lib/tests/switches";
import s from "@/components/career-test/career.module.css";

// The stream selector is behind the NEXT_PUBLIC_SHOW_STREAM_SELECTOR switch (lib/tests/switches.ts, off by
// default): while it is off, every /tests/stream-selector route returns 404 and the hub shows "Coming soon".
// While it is on, middleware.ts asks for a login. No ads on these pages.
export default function StreamSelectorLayout({ children }: { children: React.ReactNode }) {
  if (!SHOW_STREAM_SELECTOR) notFound();
  return <div className={`${s.page} flex-1`}>{children}</div>;
}
