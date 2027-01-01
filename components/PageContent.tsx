// The page's content. No fade between pages: the text is there from the first paint, with or without JavaScript.
// The page's one <main>: pages must not add their own inside it.
// id "content" is where the "Skip to content" link goes (components/SkipLink.tsx).
export default function PageContent({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" tabIndex={-1} className="outline-none">
      {children}
    </main>
  );
}
