"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SPIN_PRIZES } from "@/lib/data";
import { ProductIcon } from "@/lib/icons";
import type { Product } from "@/lib/types";
import { burst, bumpCartBadge, money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "./StoreProvider";

/* ---------------- Quick view ---------------- */

function QuickViewBody({ product }: { product: Product }) {
  const { setQuick, addLine, setDrawerOpen, share, showToast } = useStore();
  const [h, setH] = useState("");
  const [w, setW] = useState("");
  const kid = product.cat === "kids";
  const sizes = product.sz && product.sz.length ? product.sz : kid ? ["4", "6", "8", "10"] : ["S", "M", "L", "XL"];
  const colours = product.cl && product.cl.length ? product.cl : ["Navy", "White", "Sand", "Olive"];
  const size = sizes[Math.min(1, sizes.length - 1)];
  const colour = colours[0];
  const rows: [string, string][] = kid
    ? [["4", "3-4 yrs"], ["6", "5-6 yrs"], ["8", "7-8 yrs"], ["10", "9-10 yrs"]]
    : [["S", "92 cm"], ["M", "98 cm"], ["L", "104 cm"], ["XL", "110 cm"]];

  const suggest = () => {
    const hv = +h, wv = +w;
    if (!hv || !wv) return "";
    let k = wv < 60 ? 0 : wv < 72 ? 1 : wv < 85 ? 2 : 3;
    if (hv > 178) k = Math.min(3, k + 1);
    return "We suggest size " + ["S", "M", "L", "XL"][k] + ". Check the size chart below.";
  };

  const add = (openCart: boolean) => {
    addLine({ n: product.n, s: size, c: colour, p: +product.p, q: 1 });
    bumpCartBadge();
    setQuick(null);
    showToast(product.n + " added to cart");
    if (openCart) setDrawerOpen(true);
  };

  return (
    <Dialog open onOpenChange={o => { if (!o) setQuick(null); }}>
      <DialogContent className="modal" aria-describedby={undefined}>
        <Button className="x" id="qx" type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setQuick(null)}>&times;</Button>
        <div className="mg">
          <div className="pic" id="qp">
            {product.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.img} alt={product.n} decoding="async" />
            ) : (
              <ProductIcon icon={product.ic} />
            )}
          </div>
          <div>
            <DialogTitle className="dlg-title" id="qn">{product.n}</DialogTitle>
            <div className="price" id="qpr">{money(+product.p)}</div>
            <p id="qd">{product.d}. Designed for all-day comfort.</p>
            <ul>
              <li>Machine wash cold, do not bleach</li>
              <li>7-day easy size exchange</li>
              <li>Cash on delivery available</li>
            </ul>
            {!kid && (
              <div className="rec" id="rec">
                <b>Find my size</b>
                <div className="rr">
                  <Input id="rh" type="number" inputMode="numeric" placeholder="Height (cm)" aria-label="Height in centimetres" value={h} onChange={e => setH(e.target.value)} />
                  <Input id="rw" type="number" inputMode="numeric" placeholder="Weight (kg)" aria-label="Weight in kilograms" value={w} onChange={e => setW(e.target.value)} />
                </div>
                <div id="rs">{suggest()}</div>
              </div>
            )}
            <table id="qt">
              <tbody>
                <tr><th>Size</th><th>{kid ? "Age" : "Chest"}</th></tr>
                {rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}
              </tbody>
            </table>
            <Button variant="default" className="btn solid" id="qa" type="button" style={{ width: "100%" }} onClick={() => add(false)}>Add to cart</Button>
            <Button variant="default" className="btn" id="qb" type="button" onClick={() => add(true)}>Buy now</Button>
            <Button
              variant="outline" className="btn shr" id="qsh" type="button"
              onClick={() => share(product.n + " | Z-Expert Clothing", `Look at ${product.n} (${money(+product.p)}) from Z-Expert Clothing.`)}
            >
              Share
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function QuickView() {
  const { quick } = useStore();
  if (!quick) return null;
  return <QuickViewBody key={quick.n} product={quick} />;
}

/* ---------------- Compare ---------------- */

export function CompareModal() {
  const { compareOpen, setCompareOpen, products, compare } = useStore();
  const items = products.filter(p => compare.includes(p.n));
  const offOf = (p: Product) => (p.o && +p.o > +p.p ? Math.round((1 - +p.p / +p.o) * 100) : 0);
  const rows: [string, (p: Product) => string][] = [
    ["Price", p => money(+p.p)],
    ["Discount", p => "-" + offOf(p) + "%"],
    ["Rating", p => `★ ${p.r || 0} (${p.rv || 0})`],
    ["Sold", p => p.sd || "0"],
    ["Fabric and fit", p => p.d || ""],
    ["Stock", p => (p.st === undefined || (p.st as unknown) === "" ? 99 : +p.st) + " left"],
  ];
  return (
    <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
      <DialogContent className="modal" aria-describedby={undefined}>
        <Button className="x" data-x type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setCompareOpen(false)}>&times;</Button>
        <DialogTitle style={{ margin: "0 0 12px" }}>Compare products</DialogTitle>
        <div style={{ overflowX: "auto" }}>
          <table id="ct">
            <tbody>
              <tr><th></th>{items.map(p => <th key={p.n} style={{ color: "var(--text)" }}>{p.n}</th>)}</tr>
              {rows.map(([label, fn]) => (
                <tr key={label}><th>{label}</th>{items.map(p => <td key={p.n}>{fn(p)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Spin and win ---------------- */

export function SpinModal() {
  const { spinOpen, setSpinOpen, spinPrizeIdx, applySpinPrize } = useStore();
  const [deg, setDeg] = useState(0);
  const [spun, setSpun] = useState(false);
  const [result, setResult] = useState("");

  const wasOpen = useRef(false);
  useEffect(() => {
    if (spinOpen && !wasOpen.current && spinPrizeIdx !== null) {
      setResult("You already won " + SPIN_PRIZES[spinPrizeIdx][0] + ". It is applied in your cart.");
    }
    wasOpen.current = spinOpen;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinOpen]);

  const segments = useMemo(() => SPIN_PRIZES.map((q, i) => {
    const a1 = i * Math.PI / 3, a2 = (i + 1) * Math.PI / 3, r = 148, c = 150;
    const x1 = c + r * Math.sin(a1), y1 = c - r * Math.cos(a1);
    const x2 = c + r * Math.sin(a2), y2 = c - r * Math.cos(a2);
    const f = i % 2 ? "var(--amber)" : "var(--navy)";
    const t = i % 2 ? "var(--onamber)" : "var(--ice)";
    return (
      <g key={i}>
        <path d={`M150 150L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`} fill={f} stroke="var(--ice)" strokeWidth="2" />
        <text x="150" y="60" transform={`rotate(${i * 60 + 30} 150 150)`} textAnchor="middle"
          fontSize={q[0].length > 8 ? 12 : 15} fontWeight="800" fill={t} fontFamily="Montserrat,sans-serif">
          {q[0]}
        </text>
      </g>
    );
  }), []);

  const spin = () => {
    if (spinPrizeIdx !== null || spun) return;
    setSpun(true);
    const i = Math.floor(Math.random() * SPIN_PRIZES.length);
    setDeg(360 * 6 + (360 - (i * 60 + 30)));
    setTimeout(() => {
      applySpinPrize(i);
      setResult("You won " + SPIN_PRIZES[i][0] + "! It is applied in your cart.");
      burst(window.innerWidth / 2, window.innerHeight / 2, 80);
    }, 4700);
  };

  return (
    <Dialog open={spinOpen} onOpenChange={setSpinOpen}>
      <DialogContent className="modal spin" aria-describedby={undefined}>
        <Button className="x" id="spx" type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setSpinOpen(false)}>&times;</Button>
        <DialogTitle className="dlg-title">Spin and win</DialogTitle>
        <p className="lead" style={{ margin: "6px 0 18px" }}>Everyone wins a discount. One spin per visitor.</p>
        <div className="wl">
          <i className="ptr" />
          <svg id="wheel" viewBox="0 0 300 300" aria-hidden="true" style={{ transform: `rotate(${deg}deg)` }}>
            {segments}
            <circle cx="150" cy="150" r="24" fill="var(--bg)" stroke="var(--amber)" strokeWidth="4" />
          </svg>
        </div>
        <Button variant="default" className="btn solid" id="spgo" type="button" style={{ marginTop: 18 }} disabled={spinPrizeIdx !== null || spun} onClick={spin}>
          Spin now
        </Button>
        <p id="spr" aria-live="polite" style={{ fontWeight: 700, margin: "14px 0 0" }}>{result}</p>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- AI stylist ---------------- */

export function AiStylistModal() {
  const { aiOpen, setAiOpen, products } = useStore();
  const [q, setQ] = useState("");
  const [out, setOut] = useState("");

  const ask = () => {
    const text = q.trim();
    if (!text) { setOut("Tell me the occasion, your budget and who it is for first."); return; }
    const lower = text.toLowerCase();
    const km = lower.match(/(\d+(?:\.\d+)?)\s*k\b/);
    const num = lower.replace(/,/g, "").match(/\d{3,}/);
    const budget = km ? +km[1] * 1000 : num ? +num[0] : 0;
    const cat =
      /women|woman|ladies|lady|dress|blouse|girl/.test(lower) && !/kid|child|boy|baby/.test(lower) ? "women" :
      /kid|child|children|boy|girl|baby|toddler/.test(lower) ? "kids" :
      /men|man|male|gent/.test(lower) ? "men" : "";
    const stop = new Set(["the", "for", "and", "with", "need", "want", "buy", "please", "budget", "lkr", "rs", "should", "wear", "wearing", "outfit", "something", "look", "looking", "nice", "good", "under", "about", "can", "you", "suggest", "show", "me", "its", "it", "a", "an"]);
    const words = lower.split(/[^a-z]+/).filter(w => w.length > 2 && !stop.has(w));

    const scored = products.map((p, i) => {
      const hay = `${p.n} ${p.d || ""} ${p.cat}`.toLowerCase();
      let score = words.filter(w => hay.includes(w)).length * 2;
      if (cat && p.cat === cat) score += 3;
      return { p, i, score };
    }).filter(x => x.score > 0);

    let picks = scored.sort((a, b) => {
      if (budget) {
        const aIn = +a.p.p <= budget ? 0 : 1, bIn = +b.p.p <= budget ? 0 : 1;
        if (aIn !== bIn) return aIn - bIn;
      }
      return b.score - a.score || a.i - b.i;
    }).slice(0, 4).map(x => x.p);

    if (!picks.length) {
      picks = [...products].sort((a, b) => +(b.r || 0) - +(a.r || 0)).slice(0, 3);
    }

    const total = picks.reduce((a, p) => a + +p.p, 0);
    const lines = picks.map((p, i) => `${i + 1}. ${p.n} — ${money(+p.p)}${p.d ? `\n   ${p.d}` : ""}`);
    setOut(
      `Here are my picks for you${cat ? ` (${cat === "kids" ? "kids" : cat})` : ""}` +
      `${budget ? ` within your ${money(budget)} budget` : ""}:\n\n` +
      lines.join("\n") +
      `\n\nTotal for these: ${money(total)}.${budget && total > budget ? " That's a little over budget — tap a product in the shop to see cheaper mix-and-match options." : " Tap “Add to cart” on anything you like above."}`
    );
  };

  return (
    <Dialog open={aiOpen} onOpenChange={setAiOpen}>
      <DialogContent className="modal spin" aria-describedby={undefined}>
        <Button className="x" data-x type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setAiOpen(false)}>&times;</Button>
        <DialogTitle className="dlg-title">AI stylist</DialogTitle>
        <p className="lead" style={{ margin: "6px 0 14px" }}>Tell me the occasion, your budget and who it is for. I will pick from our collection.</p>
        <Textarea
          id="aq" rows={3} placeholder="e.g. A smart casual outfit for a wedding, budget LKR 8,000"
          aria-label="Describe what you need" value={q} onChange={e => setQ(e.target.value)}
        />
        <Button variant="default" className="btn solid" id="ago" type="button" style={{ marginTop: 12, width: "100%" }} onClick={ask}>
          Ask the stylist
        </Button>
        <div id="ao" aria-live="polite" style={{ textAlign: "left", marginTop: 14, whiteSpace: "pre-wrap" }}>{out}</div>
      </DialogContent>
    </Dialog>
  );
}
