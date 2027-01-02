import { allPosts } from "@/lib/blog";
import { verifiedCountries, verifiedExams } from "@/lib/abroad";
import { SHOW_ABROAD, SHOW_COLLEGES, SHOW_UPDATES } from "@/lib/features";
import { SHOW_CAREER_TEST } from "@/lib/career-test/switches";
import { absoluteUrl, SITE_NAME } from "@/lib/site";
import { SITE_DESCRIPTION } from "@/lib/structured-data";

// /llms.txt (https://llmstxt.org): a plain-text guide to the site for AI answer engines: what UrNextMove is,
// how the facts are checked, the main sections and the pages in them, and how to reach us. Built from the
// same VERIFIED data as the pages and the sitemap (sections behind a switch only while it is on).
// Built on each request, so a newly verified college is listed at once without a deploy (the hourly
// rebuild it had before never ran on Vercel: the build-time copy stayed live until the next deploy).
export const dynamic = "force-dynamic";

const link = (name: string, path: string, note?: string) => `- [${name}](${absoluteUrl(path)})${note ? `: ${note}` : ""}`;

async function collegeLines() {
  const { verifiedColleges } = await import("@/lib/colleges/data");
  const { examPath, examsInUse, collegesForExam } = await import("@/lib/colleges/exams");
  const { place } = await import("@/lib/colleges/format");
  const list = await verifiedColleges();
  const colleges = list.map((c) =>
    link(c.name, `/colleges/${c.slug}`, [place(c), c.type, c.establishedYear ? `established ${c.establishedYear}` : null].filter(Boolean).join(", ")),
  );
  const exams = examsInUse(list).map((e) => {
    const n = collegesForExam(list, e.slug)?.list.length ?? 0;
    return link(`Colleges that accept ${e.name}`, examPath(e.slug), `${n} checked ${n === 1 ? "college" : "colleges"}`);
  });
  return { colleges, exams };
}

export async function GET() {
  const { colleges, exams } = SHOW_COLLEGES ? await collegeLines() : { colleges: [], exams: [] };
  const posts = allPosts();

  const sections: [string, string[]][] = [
    [
      "Main sections",
      [
        link("Home", "/", "colleges, entrance exams and the latest updates"),
        ...(SHOW_COLLEGES
          ? [
              link("Colleges", "/colleges", "colleges in Punjab, Haryana, Delhi and Chandigarh with courses, eligibility, entrance exams and fees"),
              link("Entrance exams", "/exams", "which checked colleges accept each exam, exam dates and practice tests"),
            ]
          : []),
        ...(SHOW_UPDATES ? [link("Latest updates", "/updates", "open internships, PhD and MS positions, scholarships and exam dates")] : []),
        link("Practice tests", "/opportunities", "free test series, chapter tests and DPPs for entrance exams"),
        ...(SHOW_ABROAD ? [link("Study abroad", "/abroad", "country guides, costs in rupees, English tests and scholarships")] : []),
        ...(SHOW_CAREER_TEST ? [link("Free career test", "/career-test", "50 questions for Class 9 to 12 and graduates (no login needed; a free account saves the result)")] : []),
        link("Blog", "/blog", "guides for students"),
      ],
    ],
    ["Colleges", colleges],
    ["Colleges by entrance exam", exams],
    [
      "Study abroad",
      SHOW_ABROAD
        ? [
            ...verifiedCountries().map((c) => link(`Study in ${c.name}`, `/abroad/${c.slug}`)),
            ...verifiedExams().map((e) => link(e.name, `/abroad/exams/${e.slug}`)),
            link("Scholarships abroad", "/abroad/scholarships"),
          ]
        : [],
    ],
    ["Blog", posts.map((p) => link(p.title, `/blog/${p.slug}`, `updated ${p.updated}`))],
    [
      "Contact",
      [
        link("Contact page", "/contact"),
        "- Email: radiantedu1@gmail.com",
        "- Phone: +91 98762 15836, +91 99882 42737",
      ],
    ],
  ];

  const text = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `${SITE_NAME} is a free portal for students in India after Class 12: colleges, entrance exams, admission and opportunity updates, practice tests and study-abroad guides.`,
    "",
    "## How the facts are checked",
    "",
    "- Every fact on a college, exam, update or study-abroad page comes from an official source (the college's or exam body's own website, UGC, AICTE, NAAC, NIRF, a government page, or the organisation's own post).",
    "- Each fact shows its source link and the date we last checked it. Please cite the page and that date.",
    "- Only checked (verified) entries are published; anything we could not confirm says \"Not available yet\" or \"Coming soon\". Fees are shown exactly as published, for the year shown: by the college, or for some B.Sc. Nursing colleges the provisional tuition set by the state government (Punjab: printed in the BFUHS prospectus, counselling seats only; Haryana: printed in the Haryana Government Gazette). Each such fee is labelled with the government's name.",
    "- We do not publish ratings, rankings of our own, or reviews.",
    "",
    ...sections
      .filter(([, lines]) => lines.length > 0)
      .flatMap(([title, lines]) => [`## ${title}`, "", ...lines, ""]),
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
