// First focusable element on every page: hidden until it gets keyboard focus, then jumps past the header to the
// page's content (components/PageContent.tsx).
export default function SkipLink() {
  return (
    <a
      href="#content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-ink focus:px-5 focus:py-3 focus:font-bold focus:text-white focus:outline-3 focus:outline-offset-2 focus:outline-coral"
    >
      Skip to content
    </a>
  );
}
