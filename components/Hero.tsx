"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { HeroLogo } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { useStore } from "./StoreProvider";

// Lazy load Three.js canvas - it's decorative and shouldn't block first paint
const HeroCanvas = dynamic(() => import("./HeroCanvas"), { 
  ssr: false,
  loading: () => null 
});

const pad = (v: number) => String(v).padStart(2, "0");

function useCountdown() {
  const [t, setT] = useState({ h: "00", m: "00", s: "00" });
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      const s = Math.floor((end.getTime() - now.getTime()) / 1000);
      setT({ h: pad(Math.floor(s / 3600)), m: pad(Math.floor((s % 3600) / 60)), s: pad(s % 60) });
    };
    tick();
    const iv = setInterval(tick, 1000);
    return () => clearInterval(iv);
  }, []);
  return t;
}

export default function Hero() {
  const { cfg, setSpinOpen, showToast, setSort } = useStore();
  const { h, m, s } = useCountdown();
  const [tilt, setTilt] = useState({ ry: 0, rx: 0 });
  const heroRef = useRef<HTMLDivElement>(null);

  const onMove = (e: React.MouseEvent) => {
    const el = heroRef.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--mx", x * 100 + "%");
    el.style.setProperty("--my", y * 100 + "%");
    setTilt({ ry: (x - 0.5) * 18, rx: (0.5 - y) * 14 });
  };

  const copyCode = async () => {
    try { await navigator.clipboard.writeText(cfg.promo); showToast("Code " + cfg.promo + " copied"); }
    catch { showToast("Code: " + cfg.promo); }
    const pc = document.getElementById("pc") as HTMLInputElement | null;
    if (pc) pc.value = cfg.promo;
  };

  const marquee = ["MUCH BETTER FOREVER", "QUALITY YOU CAN FEEL", "Z-EXPERT CLOTHING", "ISLAND-WIDE DELIVERY"];

  return (
    <>
      <div className="hero" ref={heroRef} onMouseMove={onMove} onMouseLeave={() => setTilt({ ry: 0, rx: 0 })}>
        <i className="blob b1" />
        <i className="blob b2" />
        <HeroCanvas />
        <div className="wrap">
          <div>
            <div className="hero-badge"><i /> Everyday essentials, made in Sri Lanka</div>
            <h1>Much better, <span className="gt">forever.</span></h1>
            <p>Clothing made to look sharp today and hold up for years. Clean cuts, breathable combed fabrics, custom DTF prints and fair prices—delivered island-wide with Cash on Delivery.</p>
            <div className="btns">
              <Button asChild variant="default" className="btn solid"><a href="#shop">Shop the collection</a></Button>
              <Button asChild variant="outline" className="btn ghost"><a href="#custom-dtf">Custom DTF Print</a></Button>
            </div>
            <div className="hero-metrics">
              <div><b>4.8 ★</b><span>Verified buyer rating</span></div>
              <div><b>2–4 Days</b><span>Island-wide delivery</span></div>
              <div><b>7-Day</b><span>Easy size exchange</span></div>
            </div>
          </div>
          <div className="hero-card-wrap">
            <div style={{
              width: "min(410px, 100%)",
              transform: `perspective(900px) rotateY(${tilt.ry}deg) rotateX(${tilt.rx}deg)`,
              transition: "transform .18s",
            }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src="/products/hero-tshirt.jpg" 
                alt="Z-Expert Warrior T-Shirt - Premium graphic tee"
                className="hero-product-img"
                loading="eager"
                width={410}
                height={520}
              />
            </div>
            <div className="hero-float">
              <strong>Island-Wide COD</strong>
              Pay when your parcel arrives in Galle, Colombo, Kandy, Matara &amp; beyond.
            </div>
          </div>
        </div>
      </div>

      <div className="strip">
        <div className="wrap">
          <span>Island-wide delivery enquiries</span>
          <span>WhatsApp ordering</span>
          <span>Customer support</span>
          <span>New styles</span>
        </div>
      </div>

      <section className="flash" id="flash">
        <div className="wrap fl">
          <div>
            <h2>Flash sale</h2>
            <p>
              Up to 23% off selected styles. Extra <span id="vpct">{Math.round(cfg.promoPct * 100)}%</span> off with code{" "}
              <b id="vc">{cfg.promo}</b>{" "}
              <Button type="button" variant="secondary" size="sm" className="vcb" id="vcb" onClick={copyCode}>Copy</Button>
            </p>
          </div>
          <div className="cdw">
            <small>Ends in</small>
            <div className="cd"><b id="ch">{h}</b><b id="cmn">{m}</b><b id="csc">{s}</b></div>
          </div>
          <div className="fb2">
            <Button asChild variant="default" className="btn"><a href="#shop" id="fdeal" onClick={() => setSort("off")}>Shop flash deals</a></Button>
            <Button variant="default" className="btn" id="spo" type="button" onClick={() => setSpinOpen(true)}>Spin and win</Button>
          </div>
        </div>
      </section>

      <div className="mq" aria-hidden="true">
        <div className="mt" id="mt">
          {[...marquee, ...marquee].map((t, i) => <span key={i}>{t}</span>)}
        </div>
      </div>
    </>
  );
}
