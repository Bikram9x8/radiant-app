import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SHOW_COLLEGES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { verifiedColleges } from "@/lib/colleges/data";
import {
  NURSING_PATH,
  nursingFacts,
  nursingFaq,
  nursingFeeText,
  nursingSourceName,
  nursingHits,
  nursingPlaces,
  nursingRows,
  nursingTitle,
  type NursingFacts,
} from "@/lib/colleges/nursing";
import { collegePath } from "@/lib/colleges/seo";
import { formatDate } from "@/lib/abroad/format";
import { absoluteUrl, fitDescription, fitTitle, SITE_NAME } from "@/lib/site";
import { breadcrumbList, faqPage, itemList, orgRef, webPage, type Crumb } from "@/lib/structured-data";
import JsonLd from "@/components/JsonLd";
import NursingList from "@/components/colleges/NursingList";
import s from "@/components/colleges/colleges.module.css";
import n from "@/components/colleges/nursing.module.css";

// Read from the database on each request, like /colleges and the exam pages, so a newly verified college
// shows at once. With no verified nursing course the page is a 404.
export const dynamic = "force-dynamic";

const CRUMBS: Crumb[] = [
  { name: "Colleges", path: "/colleges" },
  { name: "B.Sc. Nursing", path: NURSING_PATH },
];

async function load() {
  const rows = nursingRows(await verifiedColleges());
  return rows.length ? rows : null;
}

const describe = (f: NursingFacts) => {
  const where = f.states.length ? ` in ${nursingPlaces(f.states, "and")}` : "";
  return fitDescription(
    `${f.colleges} B.Sc. Nursing colleges${where}: eligibility, admission routes, seats and fees, each from an official source with the date it was checked.`,
    `${f.colleges} B.Sc. Nursing colleges${where}: eligibility, admission routes and fees from official sources.`,
    `B.Sc. Nursing colleges${where}, from official sources.`,
  );
};

export async function generateMetadata(): Promise<Metadata> {
  if (!SHOW_COLLEGES) return {};
  const rows = await load();
  if (!rows) return { title: `Not found | ${SITE_NAME}`, robots: { index: false } };
  const url = absoluteUrl(NURSING_PATH);
  const f = nursingFacts(rows);
  const pageTitle = nursingTitle(f.states);
  const title = fitTitle(`${pageTitle} | ${SITE_NAME}`, pageTitle);
  const description = describe(f);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title, description, siteName: SITE_NAME, locale: "en_IN" },
  };
}

/** "Source: BFUHS PPMET-2026 prospectus (PDF), checked 6 Dec 2026" */
function Src({ url, name, checked }: { url: string; name: string; checked: string | null }) {
  return (
    <span className={n.src}>
      Source:{" "}
      <a href={url} target="_blank" rel="noopener noreferrer">
        {name}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {checked ? `, checked ${formatDate(checked)}` : ""}
    </span>
  );
}

// B.Sc. Nursing (one shareable page for students and the partner school): key facts with their sources, the
// admission routes built from each course's entrance data, every VERIFIED college with a Nursing-stream
// course as /search cards (filter by state, type, district, girls only), a short FAQ from the same facts, and the
// next steps. Nothing on it is typed in by hand: lib/colleges/nursing.ts builds it from the verified rows.
export default async function NursingPage() {
  if (!SHOW_COLLEGES) notFound();
  const rows = await load();
  if (!rows) notFound();
  const f = nursingFacts(rows);
  const hits = nursingHits(rows);
  const faq = nursingFaq(f);
  const elig = f.eligibility;
  const title = nursingTitle(f.states);

  return (
    <div className={`${s.page} flex-1`}>
      {/* JSON-LD: the page, the colleges it lists (in the same order), its breadcrumb and its FAQ */}
      <JsonLd
        nodes={[
          webPage("CollectionPage", NURSING_PATH, title, describe(f), {
            about: { "@type": "Thing", name: "B.Sc. Nursing" },
            publisher: orgRef(),
            ...(f.checked ? { dateModified: f.checked } : {}),
          }),
          itemList(
            title,
            hits.map((h) => ({ name: h.name, url: absoluteUrl(collegePath(h.slug)) })),
          ),
          breadcrumbList(CRUMBS),
          faq.length ? faqPage(NURSING_PATH, faq) : null,
        ]}
      />

      <div className={`${s.wrap} ${s.phead}`}>
        <nav aria-label="Breadcrumb" className={s.crumbLight}>
          <Link href={CRUMBS[0].path}>{CRUMBS[0].name}</Link> / <span aria-current="page">{CRUMBS[1].name}</span>
        </nav>
        <h1 className={s.h1}>
          B.Sc. Nursing colleges{f.states.length > 0 && <> <span className={s.ser}>in {nursingPlaces(f.states)}</span></>}
        </h1>
        <p className={s.lead}>
          {`${f.colleges} government and private colleges we checked on official pages, with eligibility, how admission works and seats where the college publishes them. `}
          Every fact links to its source.
        </p>
      </div>

      <div className={`${s.wrap} ${n.root}`}>
        {/* Key facts */}
        <section className={`${s.card} ${s.sec}`} aria-labelledby="nf-facts">
          <h2 id="nf-facts" className={s.h2}>
            Key <span className={s.ser}>facts</span>
          </h2>
          <dl className={n.facts}>
            {f.duration && (
              <div className={n.fact}>
                <dt>Duration</dt>
                <dd>
                  <span className={n.big}>{f.duration}</span>
                  {elig && <Src url={elig.src.url} name={elig.srcName} checked={elig.src.checked} />}
                </dd>
              </div>
            )}
            {elig && (
              <div className={n.fact}>
                <dt>Eligibility (Punjab, BFUHS)</dt>
                <dd>
                  {elig.text}
                  <Src url={elig.src.url} name={elig.srcName} checked={elig.src.checked} />
                </dd>
              </div>
            )}
            <div className={n.fact}>
              <dt>Admission routes</dt>
              <dd>
                <ul className={n.routes}>
                  {f.routes.map((r) => {
                    // A route many colleges share: the count and each distinct source page once (most share the
                    // BFUHS prospectus); a route of a few colleges: each college with its own source
                    const pages = [
                      ...new Map(
                        r.colleges.filter((x) => x.src && x.srcName).map((x) => [x.src!.url, { src: x.src!, name: x.srcName! }]),
                      ).values(),
                    ];
                    return (
                      <li key={r.label}>
                        <b>{r.label}</b>
                        <span className={n.routeColleges}>
                          {r.colleges.length > 3 ? (
                            <>
                              {`${r.colleges.length} colleges in the list below.`}
                              {pages.map((p) => (
                                <Src key={p.src.url} url={p.src.url} name={p.name} checked={p.src.checked} />
                              ))}
                            </>
                          ) : (
                            r.colleges.map((x, i) => (
                              <span key={x.slug}>
                                {i > 0 && "; "}
                                <Link href={collegePath(x.slug)}>{x.name}</Link>
                                {x.src && x.srcName && (
                                  <>
                                    {" ("}
                                    <a href={x.src.url} target="_blank" rel="noopener noreferrer">
                                      source<span className="sr-only">: {x.srcName}, opens in a new tab</span>
                                    </a>
                                    {")"}
                                  </>
                                )}
                              </span>
                            ))
                          )}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </dd>
            </div>
            <div className={n.fact}>
              <dt>Fees</dt>
              <dd>
                {nursingFeeText(f)}
                {f.punjabRate ? (
                  <Src
                    url={f.punjabRate.src.url}
                    name={nursingSourceName(f.punjabRate.src, rows[0].college)}
                    checked={f.punjabRate.src.checked}
                  />
                ) : (
                  elig && <Src url={elig.src.url} name={elig.srcName} checked={elig.src.checked} />
                )}
              </dd>
            </div>
          </dl>
        </section>

        {/* Colleges */}
        <section className={n.section} aria-labelledby="nf-list">
          <h2 id="nf-list" className={s.h2}>
            The <span className={`${s.ser} ${s.serC}`}>colleges</span>
          </h2>
          <NursingList hits={hits} />
        </section>

        {/* FAQ: the same facts as above, in plain questions */}
        {faq.length > 0 && (
          <section className={n.section} aria-labelledby="nf-faq">
            <h2 id="nf-faq" className={s.h2}>
              Questions <span className={s.ser}>students ask</span>
            </h2>
            <div className={n.faq}>
              {faq.map((x) => (
                <details key={x.q}>
                  <summary>{x.q}</summary>
                  <p>{x.a}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Next steps: existing routes only (no new form) */}
        <section className={`${n.section} ${n.cta}`} aria-labelledby="nf-next">
          <div>
            <h2 id="nf-next">Not sure nursing is for you?</h2>
            <p>Take our free career test, or ask UrNextMove about colleges and admission.</p>
          </div>
          <div className={n.ctaAct}>
            {SHOW_CAREER_TEST && (
              <Link className={`${s.btn} ${s.btnPri}`} href="/career-test">
                Take the free career test
              </Link>
            )}
            <Link className={`${s.btn} ${s.btnOutDark}`} href="/contact">
              Ask UrNextMove
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
