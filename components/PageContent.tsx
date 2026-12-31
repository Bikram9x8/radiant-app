// The page's content. No fade between pages: the text is there from the first paint, with or without JavaScript.
// id "content" is where the "Skip to content" link goes (components/SkipLink.tsx).
export default function PageContent({ children }: { children: React.ReactNode }) {
  return (
    <div id="content" tabIndex={-1} className="outline-none">
      {children}
    </div>
  );
}
