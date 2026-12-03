import type { Metadata } from "next";
import { pageMeta, SITE_NAME } from "@/lib/site";
import TestsPage from "./TestsPage";

// The full list of open practice tests (the Exams hub shows the first few). The list itself is a client
// component (TestsPage.tsx); this server page only adds the page title.
const TITLE = `Practice tests | ${SITE_NAME}`;
const DESCRIPTION = "Free practice tests for JEE, NEET, CUET and other entrance exams: open test series, chapter tests and DPPs.";

export const metadata: Metadata = pageMeta({ path: "/opportunities", title: TITLE, description: DESCRIPTION });

export default function Page() {
  return <TestsPage />;
}
