import type { Metadata } from "next";
import { absoluteUrl, pageMeta, SITE_NAME } from "@/lib/site";
import { initialTests } from "@/lib/tests-list";
import { breadcrumbList, itemList } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import TestsPage from "./TestsPage";

// The full list of open practice tests (the Exams hub shows the first few). The heading, intro and the
// first (unfiltered) list are rendered here on the server, so they are in the HTML for every crawler; the
// filters and search then work in the browser as before (TestsPage.tsx, GET /api/opportunities?tests=1).
const TITLE = `Practice tests | ${SITE_NAME}`;
const DESCRIPTION = "Free practice tests for JEE, NEET, CUET and other entrance exams: open test series, chapter tests and DPPs.";

export const metadata: Metadata = pageMeta({ path: "/opportunities", title: TITLE, description: DESCRIPTION });

// Cached and rebuilt in the background at most every 5 minutes (like the Exams hub). The browser also
// reloads the list as soon as the page opens, so an ended test never stays for long.
export const revalidate = 300;

export default async function Page() {
  const initial = await initialTests();
  return (
    <>
      {/* JSON-LD: the breadcrumb shown on the page and the tests it lists first (the same data) */}
      <JsonLd
        nodes={[
          breadcrumbList([
            { name: "Home", path: "/" },
            { name: "Practice tests", path: "/opportunities" },
          ]),
          initial.tests.length > 0 &&
            itemList(
              "Practice tests",
              initial.tests.map((t) => ({ name: t.title.trim(), url: absoluteUrl(`/opportunities/${t.id}`) })),
            ),
        ]}
      />
      <TestsPage initial={initial} />
    </>
  );
}
