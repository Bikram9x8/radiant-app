import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SHOW_COLLEGES } from "@/lib/features";
import { verifiedColleges } from "@/lib/colleges/data";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { examPath, examsInUse } from "@/lib/colleges/exams";
import { courseGroups } from "@/lib/colleges/courses";
import { toListCollege } from "@/lib/colleges/list-view";
import Link from "next/link";
import CollegeFinder, { type ListOptions } from "@/components/colleges/CollegeFinder";
import JsonLd from "@/components/JsonLd";
import { itemList, webPage } from "@/lib/structured-data";
import { collegePath } from "@/lib/colleges/seo";
import s from "@/components/colleges/colleges.module.css";

// Read from the database on each request (like /higher), so a newly verified college shows at once
export const dynamic = "force-dynamic";

const TITLE = `Colleges in Punjab, Haryana, Delhi and Chandigarh | ${SITE_NAME}`;
const DESCRIPTION =
  "Colleges with courses, eligibility, entrance exams and fees, every fact from an official source with the date it was checked.";

// While the switch is off the page is a 404, so it gets no canonical or Open Graph
export const metadata: Metadata = SHOW_COLLEGES
  ? {
      title: TITLE,
      description: DESCRIPTION,
      alternates: { canonical: absoluteUrl("/colleges") },
      openGraph: { type: "website", url: absoluteUrl("/colleges"), title: TITLE, description: DESCRIPTION, siteName: SITE_NAME, locale: "en_IN" },
    }
  : {};

/** Select options from the values the colleges have: no blanks or repeats, A to Z */
const plain = (values: (string | null)[]) =>
  [...new Set(values.filter((v): v is string => !!v))].sort().map((v) => ({ value: v, label: v }));

// College list (radiant-design/college-pages.html, "finder" view): VERIFIED colleges only,
// searched by name, filtered and sorted in the browser, 20 at a time. The finder reads and writes the URL itself
// (?course=bca&sort=fee...), e.g. from the homepage finder or a college page's breadcrumb.
export default async function CollegesPage() {
  if (!SHOW_COLLEGES) notFound(); // also checked in the layout; this keeps the database untouched
  const colleges = await verifiedColleges();
  const exams = examsInUse(colleges);
  const courses = colleges.flatMap((c) => c.courses);
  const options: ListOptions = {
    state: plain(colleges.map((c) => c.state)),
    type: plain(colleges.map((c) => c.type)),
    stream: plain(courses.map((k) => k.stream)),
    level: plain(courses.map((k) => k.level)),
    course: courseGroups(colleges).map((g) => ({ value: g.id, label: g.label })),
    exam: exams.map((e) => ({ value: e.slug, label: e.name })),
  };

  return (
    <div className={`${s.page} flex-1`}>
      {/* JSON-LD: the list of checked colleges the finder shows, A to Z */}
      <JsonLd
        nodes={[
          webPage("CollectionPage", "/colleges", "Colleges checked at the source", DESCRIPTION),
          itemList(
            "Colleges",
            colleges.map((c) => ({ name: c.name, url: absoluteUrl(collegePath(c.slug)) })),
          ),
        ]}
      />
      <div className={`${s.wrap} ${s.phead}`}>
        <h1 className={s.h1}>
          Colleges <span className={s.ser}>checked at the source</span>
        </h1>
        <p className={s.lead}>
          Courses, eligibility, entrance exams and fees for each college, taken from official pages only. Open
          &ldquo;Sources&rdquo; on a college to see where each fact comes from and when we checked it.
        </p>
        {exams.length > 0 && (
          <nav aria-label="By entrance exam" className={s.examRow}>
            <span>By entrance exam:</span>
            {exams.map((e) => (
              <Link key={e.slug} className={`${s.chip} ${s.chipLink}`} href={examPath(e.slug)}>
                {e.name}
              </Link>
            ))}
          </nav>
        )}
      </div>
      <CollegeFinder colleges={colleges.map(toListCollege)} options={options} />
    </div>
  );
}
