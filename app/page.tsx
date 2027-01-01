import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import s from "@/components/landing/landing.module.css";
import Hero from "@/components/landing/Hero";
import CampusScene from "@/components/landing/CampusScene";
import Ticker from "@/components/landing/Ticker";
import JourneyCards from "@/components/landing/JourneyCards";
import CollegeCards from "@/components/landing/CollegeCards";
import ExamsBand from "@/components/landing/ExamsBand";
import RecentlyAdded from "@/components/landing/RecentlyAdded";
import CareerBlock from "@/components/landing/CareerBlock";
import Guides from "@/components/landing/Guides";
import JoinBanner from "@/components/landing/JoinBanner";
import RevealOnScroll from "@/components/landing/RevealOnScroll";
import AdSlot, { ADS_ENABLED } from "@/components/AdSlot";
import { SHOW_ABROAD, SHOW_SCHOOL } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { getCountry } from "@/lib/abroad";
import { notSchoolWhere } from "@/lib/school-posts";
import { endedTestWhere } from "@/lib/test-posts";
import JsonLd from "@/components/JsonLd";
import { organization, SITE_DESCRIPTION, website } from "@/lib/structured-data";

// Under 65 characters (search results cut longer titles)
const HOME_TITLE = "UrNextMove: colleges and entrance exams after Class 12";
const HOME_DESCRIPTION = SITE_DESCRIPTION;

export const metadata: Metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  alternates: { canonical: absoluteUrl("/") },
  openGraph: { type: "website", url: absoluteUrl("/"), title: HOME_TITLE, description: HOME_DESCRIPTION, siteName: "UrNextMove", locale: "en_IN" },
};

// Cached and rebuilt in the background at most every 5 minutes (the same page for every visitor).
// Logged-in and logged-out visitors get this same page (the page reads no cookies or headers); the few
// parts that change when logged in (header menu, join banner) read the session in the browser.
// Only VERIFIED / approved data is queried, as before.
export const revalidate = 300;

// Homepage. The same page for logged-in visitors (no redirect to /dashboard).
// While Colleges is live, six sections: hero with the college finder, career test, entrance exams, checked
// colleges, guides and sign-up (plus Latest updates when something open suits school or UG students). Every card
// opens a page that exists. While Colleges is off: the older homepage with sample cards, clearly marked.
export default async function Home() {
  // Latest updates: loaded only while the switch is on. The condition is written on process.env itself (not
  // SHOW_UPDATES): that value is fixed at build time, so the bundler drops these imports when it is off.
  const HomeUpdates =
    process.env.NEXT_PUBLIC_SHOW_UPDATES === "true" ? (await import("@/components/updates/HomeUpdates")).default : null;
  const updates =
    process.env.NEXT_PUBLIC_SHOW_UPDATES === "true" ? await (await import("@/lib/updates/data")).homeUpdates() : [];

  // Colleges are live (SHOW_COLLEGES on): the hero finder and the college cards use the real VERIFIED
  // colleges. Written on process.env itself so the bundler drops the finder's client code while it is off.
  const collegesLive = process.env.NEXT_PUBLIC_SHOW_COLLEGES === "true";
  const colleges = collegesLive ? await (await import("@/lib/colleges/data")).verifiedColleges() : null;
  // The finder runs in the browser: finderProps holds only what it filters on and shows
  const finder = colleges ? (await import("@/lib/colleges/list-view")).finderProps(colleges) : null;
  const liveExams = finder?.exams.map((e) => e.slug) ?? null;
  const CollegeFinderPass = collegesLive ? (await import("@/components/landing/CollegeFinderPass")).default : null;

  // Study Abroad words for the ticker: only verified countries, none while it is switched off
  const abroadWords = SHOW_ABROAD
    ? [getCountry("uk") && "Study in UK", getCountry("canada") && "Study in Canada"].filter((w): w is string => typeof w === "string")
    : [];

  // With Colleges on, the ticker names only courses and exams that checked colleges have
  const tickerWords = finder
    ? [...finder.courses.map((c) => c.label), ...finder.exams.map((e) => e.name), ...(SHOW_CAREER_TEST ? ["Career test"] : [])]
    : undefined;

  return (
    <div className={`${s.landing} flex-1`}>
      {/* JSON-LD: who runs the site and its search (static, the same for every visitor) */}
      <JsonLd nodes={[organization(), website()]} />
      <Hero finder={CollegeFinderPass && finder ? <CollegeFinderPass {...finder} /> : undefined} />
      <CampusScene />
      <Ticker words={tickerWords} extra={abroadWords} />

      {colleges && liveExams ? (
        <>
          <CareerBlock />
          <ExamsBand live={liveExams} />
          <CollegeCards live={colleges} />
        </>
      ) : (
        <CollegesOffSections />
      )}
      {HomeUpdates && <HomeUpdates items={updates} />}
      <Guides />
      <JoinBanner />
      <RevealOnScroll />
    </div>
  );
}

// The homepage's middle while Colleges is switched off: journey cards, sample colleges, exam prep and the
// newest approved posts (real data), with the ad boxes once a real ad exists.
async function CollegesOffSections() {
  const latestOpportunities = await prisma.opportunity.findMany({
    // School posts are left out while School Education is switched off
    // Ended tests are left out too (lib/test-posts.ts); AND keeps notSchoolWhere's own NOT intact
    where: { status: "APPROVED", ...(SHOW_SCHOOL ? {} : notSchoolWhere), AND: [{ NOT: endedTestWhere() }] },
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { category: { select: { name: true } } },
  });
  return (
    <>
      {ADS_ENABLED && (
        <div className={`${s.wrap} ${s.adRow}`}>
          <AdSlot label="728 × 90 banner space" className="h-[90px] max-w-[728px]" />
        </div>
      )}
      <JourneyCards abroad={SHOW_ABROAD} />
      <CollegeCards />
      {ADS_ENABLED && (
        <div className={`${s.wrap} ${s.adRow}`}>
          <AdSlot label="970 × 120 banner space" className="h-[120px] max-w-[970px]" />
        </div>
      )}
      <ExamsBand />
      <RecentlyAdded items={latestOpportunities} />
      <CareerBlock />
    </>
  );
}
