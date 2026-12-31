"use client";

import { useEffect, useRef } from "react";

// A small slide the first time the block scrolls into view. The content is never hidden, and nothing moves for
// people who ask for reduced motion.
export default function FadeIn({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        el.animate([{ transform: "translateY(10px)" }, { transform: "none" }], { duration: 400, delay, easing: "ease-out" });
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [delay]);

  return <div ref={ref}>{children}</div>;
}
