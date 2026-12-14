"use client";

import { useEffect, useRef, useState } from "react";
import { PALETTES } from "@/lib/data";
import { BrandCopy, BrandMark } from "@/lib/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useStore } from "./StoreProvider";

const LINKS = [
  ["#shop", "Shop"],
  ["#bundles", "Outfits"],
  ["#custom-dtf", "Custom Print"],
  ["#wholesale", "Wholesale"],
  ["#track", "Track"],
  ["#contact", "Contact"],
] as const;

export default function Header() {
  const {
    cartCount, setDrawerOpen, dark, toggleDark,
    paletteIdx, setPalette, adminVisible, setAdminOpen,
  } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [palOpen, setPalOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const palRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      es => es.forEach(e => { if (e.isIntersecting) setActive("#" + e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ["shop", "bundles", "custom-dtf", "wholesale", "track", "contact"].forEach(id => {
      const s = document.getElementById(id);
      if (s) io.observe(s);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (palRef.current && !palRef.current.contains(e.target as Node)) setPalOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  return (
    <header className={scrolled ? "sc" : undefined}>
      <div className="wrap nav">
        <a className="brand" href="#top" aria-label="Z-Expert Clothing home">
          <BrandMark />
          <BrandCopy />
        </a>
        <Button
          variant="ghost" size="sm" className="menu" type="button" aria-expanded={menuOpen} aria-controls="links"
          onClick={() => setMenuOpen(o => !o)}
        >
          Menu
        </Button>
        <nav aria-label="Main">
          <ul id="links" className={menuOpen ? "open" : undefined}>
            {LINKS.map(([href, label]) => (
              <li key={href}>
                <a
                  href={href}
                  className={active === href ? "act" : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="tools">
          {adminVisible && (
            <>
              <a 
                href="/dashboard" 
                className="tb" 
                id="dashb" 
                style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "8px 14px", fontWeight: "600" }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"></rect>
                  <rect x="14" y="3" width="7" height="7"></rect>
                  <rect x="14" y="14" width="7" height="7"></rect>
                  <rect x="3" y="14" width="7" height="7"></rect>
                </svg>
                Dashboard
              </a>
              <Button variant="outline" size="sm" className="tb" id="adb" type="button" onClick={() => setAdminOpen(true)}>
                Admin
              </Button>
            </>
          )}
          <div className="pal" ref={palRef}>
            <Button
              variant="outline" size="sm" className="tb" id="palb" type="button"
              aria-expanded={palOpen} aria-controls="pm"
              onClick={e => { e.stopPropagation(); setPalOpen(o => !o); }}
            >
              Colours
            </Button>
            {palOpen && (
              <div className="pm" id="pm">
                <b>Colour palette</b>
                <div className="pg" id="pg">
                  {PALETTES.map(([name, cols], i) => (
                    <button
                      key={name} type="button"
                      title={name} aria-label={name + " palette"}
                      className={i === paletteIdx ? "on" : undefined}
                      style={{ background: `linear-gradient(135deg,${cols[0]} 50%,${cols[6]} 50%)` }}
                      onClick={() => setPalette(i)}
                    />
                  ))}
                </div>
                <small id="pn">Palette: {PALETTES[paletteIdx][0]}</small>
                <Button
                  variant="outline" size="sm" className="tb" id="theme" type="button"
                  aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
                  onClick={toggleDark}
                >
                  {dark ? "Light" : "Dark"}
                </Button>
              </div>
            )}
          </div>
          <Button variant="outline" size="sm" className="tb" id="open" type="button" aria-controls="drawer" onClick={() => setDrawerOpen(true)}>
            Cart <Badge id="cnt">{cartCount}</Badge>
          </Button>
        </div>
      </div>
    </header>
  );
}
