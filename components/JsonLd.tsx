import { graph, jsonLdHtml, type JsonLdNode } from "@/lib/structured-data";

// The page's structured data for search engines and AI answer engines: one <script> per page, all
// nodes in one @graph (lib/structured-data.ts). Server component; nothing is shown on the page.
export default function JsonLd({ nodes }: { nodes: (JsonLdNode | null | undefined | false)[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(graph(nodes))} />;
}
