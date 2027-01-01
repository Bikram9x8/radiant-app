import { SHOW_COLLEGES } from "@/lib/features";
import { getVerifiedCollege } from "@/lib/colleges/data";
import { factSources } from "@/lib/colleges/fact-sources";
import type { CollegeSources } from "@/lib/colleges/list-view";

// The official sources behind one college's card on /colleges, loaded when its "Sources" is opened (so the page
// itself stays small). Public, like the page: VERIFIED colleges only, and nothing while Colleges is switched off.
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const notFound = () => Response.json({ error: "Not found" }, { status: 404 });
  if (!SHOW_COLLEGES) return notFound();
  const c = await getVerifiedCollege((await params).slug);
  if (!c) return notFound();
  const body: CollegeSources = {
    officialWebsite: c.officialWebsite,
    items: [
      ...factSources(c, ["type", "year", "approval", "naac", "location"]),
      ...c.courses.filter((k) => k.entranceExams.length).map((k) => ({ label: "Entrance exams", src: k.src.exams })),
    ],
    fees: Object.fromEntries(c.courses.flatMap((k) => (k.src.fee ? [[k.courseId, k.src.fee]] : []))),
  };
  return Response.json(body);
}
