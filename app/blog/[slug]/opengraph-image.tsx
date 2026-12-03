import { ogImage, OG_SIZE, OG_TYPE } from "@/lib/og";
import { allPosts, getPost } from "@/lib/blog";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Article on Radiant Educations";

export function generateStaticParams() {
  return allPosts().map((p) => ({ slug: p.slug }));
}

// The article's title and category
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return ogImage({ label: "Blog", title: "Guides for students after Class 12" });
  return ogImage({ label: post.category, title: post.title });
}
