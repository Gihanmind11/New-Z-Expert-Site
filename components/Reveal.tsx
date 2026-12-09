"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Simple scroll-reveal wrapper: fades + slides content up when it enters
 * the viewport (once). Progressive enhancement — with JS disabled the
 * <noscript> style below keeps everything visible, and users who prefer
 * reduced motion get the content immediately with no animation.
 */
export default function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      setInView(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      es => {
        es.forEach(e => {
          if (e.isIntersecting) {
            setInView(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <>
      <noscript>
        <style>{".rv2{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <div ref={ref} className={"rv2" + (inView ? " in" : "")}>
        {children}
      </div>
    </>
  );
}
