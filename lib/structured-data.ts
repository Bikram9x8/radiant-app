// JSON-LD (schema.org) building blocks shared by every page. Each page puts all of its nodes in ONE
// <script type="application/ld+json"> as an @graph (components/JsonLd.tsx).
//
// Rules: every value comes from data the page itself shows (VERIFIED rows only, never drafts); no ratings,
// reviews or invented FAQs; empty values are left out instead of being sent as "" or null.
import { LOGO_VERSION } from "@/components/brand/brand-svg";
import { absoluteUrl, SITE_NAME, SITE_URL } from "@/lib/site";

export type JsonLdNode = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** What UrNextMove is: the same words as the homepage meta description (app/page.tsx uses this constant) */
export const SITE_DESCRIPTION =
  "Compare colleges in Punjab, Haryana, Delhi and Chandigarh, check entrance exams and follow admission updates. Every fact links to its official source.";

/** The organisation behind the site. sameAs is left out: there are no official social profiles yet. */
export function organization(): JsonLdNode {
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: absoluteUrl(`/brand/icon-512.png${LOGO_VERSION}`), width: 512, height: 512 },
    description: SITE_DESCRIPTION,
  };
}

/** The website, with the site search (/search?q=…) as its SearchAction */
export function website(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    inLanguage: "en-IN",
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** A short reference to the organisation, for author / publisher on pages that don't carry the full node */
export const orgRef = (): JsonLdNode => ({ "@type": "Organization", "@id": ORG_ID, name: SITE_NAME, url: `${SITE_URL}/` });

export type Crumb = { name: string; path: string };

/** BreadcrumbList: the same items, in the same order, as the breadcrumb the page shows */
export function breadcrumbList(crumbs: Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((x, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: x.name,
      item: absoluteUrl(x.path),
    })),
  };
}

/** ItemList of the items a list page shows, in the order it shows them */
export function itemList(name: string, items: { name: string; url: string }[]): JsonLdNode {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.name, url: x.url })),
  };
}

/** FAQPage: only questions and answers the page itself shows, word for word */
export function faqPage(path: string, items: { q: string; a: string }[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path)}#faq`,
    mainEntity: items.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })),
  };
}

/** The page itself (WebPage / CollectionPage), linked to the website */
export function webPage(type: "WebPage" | "CollectionPage", path: string, name: string, description: string, extra: JsonLdNode = {}): JsonLdNode {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: "en-IN",
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: SITE_NAME, url: `${SITE_URL}/` },
    ...extra,
  };
}

/** One JSON-LD document for the page: all nodes in a single @graph */
export function graph(nodes: (JsonLdNode | null | undefined | false)[]) {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

/** For <script type="application/ld+json">: "<" is escaped so the text can't close the script tag */
export const jsonLdHtml = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
