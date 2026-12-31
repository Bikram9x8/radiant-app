import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta, absoluteUrl } from "@/lib/site";
import { hubTests } from "@/lib/tests/catalog";
import { publishedAptitudeTests } from "@/lib/tests/aptitude";
import { breadcrumbList, itemList, orgRef, webPage, type Crumb } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import ClassPicker from "@/components/tests/ClassPicker";
import { SHOW_CLASS_TESTS } from "@/lib/tests/switches";
import s from "@/components/career-test/career.module.css";
import t from "@/components/tests/tests.module.css";

const TITLE = "Free tests for students: career, stream and more | UrNextMove";
const H1 = "Free tests for students";
const DESCRIPTION =
  "Free tests for Class 9–12 students and graduates: the career test, the stream selector for Class 11, and more on the way. Your results stay private.";

// The site's default share image: an opengraph-image file in app/tests would also become the image of every practice
// test at /tests/<id>, which must stay exactly as it was.
export const metadata: Metadata = pageMeta({ path: "/tests", title: TITLE, description: DESCRIPTION });

const CRUMBS: Crumb[] = [
  { name: "Home", path: "/" },
  { name: "Tests", path: "/tests" },
];

// The tests hub (it replaced the old /tests → /opportunities redirect). Server-rendered; the switches decide which
// cards link to a test and which say "Coming soon". Single practice tests stay at /tests/<id> (static folders such
// as /tests/stream-selector win over that dynamic route), and the list of practice tests stays at /opportunities.
// No ads on this page or on any test page.
// Re-checked every 5 minutes, so an aptitude set published in Admin shows up without a deploy
export const revalidate = 300;

export default async function TestsHub() {
  // The aptitude card links only while its switch is on and at least one set is published (no read while off)
  const aptitude = await publishedAptitudeTests().catch(() => []);
  const tests = hubTests({ aptitudeLive: aptitude.length > 0 });
  const live = tests.filter((x) => x.href);
  return (
    <div className={`${s.page} flex-1`}>
      {/* JSON-LD: the page, the tests that have a page (in the order shown) and the breadcrumb */}
      <JsonLd
        nodes={[
          webPage("CollectionPage", "/tests", H1, DESCRIPTION, { publisher: orgRef() }),
          live.length ? itemList(H1, live.map((x) => ({ name: x.title, url: absoluteUrl(x.href!) }))) : null,
          breadcrumbList(CRUMBS),
        ]}
      />

      <section className={`${s.wrap} ${t.hubHead}`}>
        <p className={s.pill}>Free · career test open to everyone</p>
        <h1 className={s.h1}>
          Free tests <span className={s.acc}>for students.</span>
        </h1>
        <p className={s.lead} style={{ maxWidth: 680 }}>
          Short, free tests that help you think about your stream, your course and how you study. Your results are
          private to you, and every result page says plainly what the test can and cannot tell you.
        </p>

        <ul className={t.cards}>
          {tests.map((x) => (
            <li
              key={x.slug}
              className={`${s.card} ${x.href ? s.cardLift : t.cardSoon} ${t.test}`}
              style={{ "--accent": x.color } as React.CSSProperties}
            >
              <h2>{x.title}</h2>
              <p>{x.about}</p>
              <ul className={t.meta} aria-label="About this test">
                <li>{x.who}</li>
                <li>{x.size}</li>
              </ul>
              <div className={t.cardFoot}>
                {x.href ? (
                  <Link href={x.href} className={`${s.btn} ${s.btnMain}`}>
                    Take the {x.title.toLowerCase()}
                  </Link>
                ) : (
                  <span className={t.soon}>Coming soon</span>
                )}
              </div>
            </li>
          ))}
        </ul>

        {/* The class tests (Class 5–10): only while their switch is on (off until payments exist) */}
        {SHOW_CLASS_TESTS && <ClassPicker />}
        <div className={`${s.card} ${t.practice}`}>
          <div>
            <h2>Looking for practice tests?</h2>
            <p>Entrance and chapter practice tests are on the Exams page.</p>
          </div>
          <Link href="/opportunities" className={`${s.btn} ${s.btnOut}`}>
            See practice tests
          </Link>
        </div>
      </section>
    </div>
  );
}
