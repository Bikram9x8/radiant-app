import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { getMcqViewer } from "@/lib/mcq";
import { withReturnTo } from "@/lib/return-to";
import { bandFor } from "@/lib/tests/bands";
import { classMcqTests, lastClassAttempts, type ClassMcqAttempt, type ClassMcqTest } from "@/lib/tests/class-tests/server";
import {
  CLASS_BAND_LABEL,
  CLASS_BANDS,
  CLASS_MCQ_BANDS,
  CLASS_MCQ_BANDS_OUT_OF,
  CLASS_TEST_ABOUT,
  classPath,
  isClassBand,
  type ClassBand,
  type ClassMcqKind,
} from "@/lib/tests/class-tests/shared";
import { classPersonalityPath } from "@/lib/tests/class-personality/content";
import { hasVerifiedParentConsent } from "@/lib/tests/parent-consent";
import { testsSavingOn } from "@/lib/tests/server";
import ClassConsent from "@/components/tests/ClassConsent";
import DeleteAttempt from "@/components/tests/DeleteAttempt";
import s from "@/components/career-test/career.module.css";
import t from "@/components/tests/tests.module.css";

type Props = { params: Promise<{ band: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { band } = await params;
  const label = isClassBand(band) ? CLASS_BAND_LABEL[band] : "Class";
  return {
    title: `Tests for ${label} | UrNextMove`,
    description: `Aptitude, reasoning skills and personality (self-discovery) tests for ${label} students.`,
    robots: { index: false, follow: false },
  };
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

// One class group's three tests: Aptitude test, Reasoning skills test (practice tests at /tests/<id>, listed only once
// published) and Personality (self-discovery). The aptitude and reasoning tests save every attempt, so a logged-in
// student needs a parent's consent before they can start; each result can be deleted here. No ads.
export default async function ClassTestsPage({ params }: Props) {
  const { band: raw } = await params;
  if (!isClassBand(raw)) notFound();
  const band: ClassBand = raw;
  const label = CLASS_BAND_LABEL[band];

  const [viewer, session, tests] = await Promise.all([getMcqViewer(), getServerSession(authOptions), classMcqTests(band).catch(() => [])]);
  const userId = session?.user?.id ?? null;
  const student = viewer.kind === "student" ? viewer : null;
  const consent = student && userId ? await hasVerifiedParentConsent(userId).catch(() => false) : false;
  const attempts = student ? await lastClassAttempts(student.studentId, tests.map((x) => x.id)).catch(() => []) : [];
  const saving = testsSavingOn();

  return (
    <section className={`${s.wrap} ${t.hubHead}`}>
      <nav aria-label="Breadcrumb" style={{ marginBottom: 14, fontSize: 14 }}>
        <Link href="/tests" style={{ color: "var(--teal-dark)", fontWeight: 700 }}>
          Tests
        </Link>{" "}
        / <span aria-current="page">{label}</span>
      </nav>
      <p className={s.pill}>{label} · 3 tests</p>
      <h1 className={s.h1}>
        Tests for <span className={s.acc}>{label}.</span>
      </h1>
      <p className={s.lead} style={{ maxWidth: 680 }}>
        An aptitude test, a reasoning skills test and a personality (self-discovery) activity, written for {label}. Your
        results are private to you, and you can delete them at any time.
      </p>

      <div className={s.choices} role="group" aria-label="Choose your class" style={{ marginTop: 18 }}>
        {CLASS_BANDS.map((b) => (
          <Link key={b} href={classPath(b)} className={`${s.choice} ${t.classChip}`} aria-current={b === band ? "page" : undefined}>
            {CLASS_BAND_LABEL[b]}
          </Link>
        ))}
      </div>

      {!userId && (
        <p className={s.status} style={{ marginTop: 18 }}>
          <Link href={withReturnTo("/login", classPath(band))} className={`${s.btn} ${s.btnMain}`}>
            Log in to take the tests
          </Link>
        </p>
      )}
      {student && !saving && (
        <p className={s.status} role="note" style={{ marginTop: 18 }}>
          Saving results is switched off right now, so the aptitude and reasoning tests can&rsquo;t start yet.
        </p>
      )}
      {student && saving && !consent && (
        <div style={{ marginTop: 18 }}>
          <ClassConsent band={band} />
        </div>
      )}

      <ul className={t.cards}>
        {(["aptitude", "reasoning"] as ClassMcqKind[]).map((kind) => (
          <McqCard
            key={kind}
            kind={kind}
            band={band}
            test={tests.find((x) => x.kind === kind) ?? null}
            attempt={attempts.find((a) => a.testId === tests.find((x) => x.kind === kind)?.id) ?? null}
            canStart={!!student && consent}
            loggedIn={!!userId}
          />
        ))}
        <li className={`${s.card} ${s.cardLift} ${t.test}`} style={{ "--accent": CLASS_TEST_ABOUT.personality.color } as React.CSSProperties}>
          <h2>{CLASS_TEST_ABOUT.personality.title}</h2>
          <p>{CLASS_TEST_ABOUT.personality.about}</p>
          <ul className={t.meta} aria-label="About this test">
            <li>{label}</li>
            <li>{CLASS_TEST_ABOUT.personality.size}</li>
          </ul>
          <div className={t.cardFoot}>
            <Link href={classPersonalityPath(band)} className={`${s.btn} ${s.btnMain}`}>
              Open the personality activity
            </Link>
          </div>
        </li>
      </ul>
    </section>
  );
}

function McqCard({
  kind,
  band,
  test,
  attempt,
  canStart,
  loggedIn,
}: {
  kind: ClassMcqKind;
  band: ClassBand;
  test: ClassMcqTest | null;
  attempt: ClassMcqAttempt | null;
  canStart: boolean;
  loggedIn: boolean;
}) {
  const about = CLASS_TEST_ABOUT[kind];
  return (
    <li
      className={`${s.card} ${test ? s.cardLift : t.cardSoon} ${t.test}`}
      style={{ "--accent": about.color } as React.CSSProperties}
    >
      <h2>{about.title}</h2>
      <p>{about.about}</p>
      <ul className={t.meta} aria-label="About this test">
        <li>{CLASS_BAND_LABEL[band]}</li>
        <li>{about.size}</li>
      </ul>
      {attempt && (
        <p className={s.status} style={{ margin: "10px 0 0" }}>
          Your last result: <b>{attempt.score} / {attempt.total}</b> ·{" "}
          {bandFor(CLASS_MCQ_BANDS, attempt.score, attempt.total, CLASS_MCQ_BANDS_OUT_OF)} · {fmt(attempt.submittedAt)}{" "}
          <DeleteAttempt id={attempt.id} kind="class" band={band} name={`your ${about.title.toLowerCase()} result`} />
        </p>
      )}
      <div className={t.cardFoot}>
        {!test ? (
          <span className={t.soon}>Not available yet</span>
        ) : canStart ? (
          <Link href={`/tests/${test.id}`} className={`${s.btn} ${s.btnMain}`}>
            {attempt ? "Take it again" : "Start the test"}
          </Link>
        ) : (
          <span className={t.soon}>{loggedIn ? "A parent agrees first" : "Log in to start"}</span>
        )}
      </div>
    </li>
  );
}
