"use client";

import { useEffect, useMemo, useState } from "react";
import { CMAP } from "@/lib/data";
import { ProductIcon } from "@/lib/icons";
import type { Product } from "@/lib/types";
import { burst, bumpCartBadge, money } from "@/lib/utils";
import { useStore } from "./StoreProvider";

const CHIPS = [
  ["all", "All"], ["men", "Men"], ["women", "Women"], ["kids", "Kids"], ["saved", "Saved"],
] as const;

function sizesOf(p: Product) {
  return p.sz && p.sz.length ? p.sz : p.cat === "kids" ? ["4", "6", "8", "10"] : ["S", "M", "L", "XL"];
}
function coloursOf(p: Product) {
  return p.cl && p.cl.length ? p.cl : ["Navy", "White", "Sand", "Olive"];
}

function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { wish, toggleWish, compare, toggleCompare, addLine, setQuick, showToast } = useStore();
  const sizes = sizesOf(product);
  const colours = coloursOf(product);
  const [size, setSize] = useState(sizes[Math.min(1, sizes.length - 1)]);
  const [colour, setColour] = useState(colours[0]);
  const [added, setAdded] = useState(false);

  const saved = wish.includes(product.n);
  const off = product.o && +product.o > +product.p ? Math.round((1 - +product.p / +product.o) * 100) : 0;
  const soldOut = product.st === 0;

  const onAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    addLine({ n: product.n, s: size, c: colour, p: +product.p, q: 1 });
    showToast(product.n + " added to cart");
    const r = e.currentTarget.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 16);
    bumpCartBadge();
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="item" style={{ animationDelay: Math.min(index, 8) * 45 + "ms" }}>
      <div className="pic">
        {product.nw ? <span className="tag">New</span> : null}
        <button
          type="button" className="hrt" aria-label="Save to wishlist" aria-pressed={saved}
          onClick={() => toggleWish(product.n)}
        >
          {saved ? "♥" : "♡"}
        </button>
        {product.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.img} alt={product.n} loading="lazy" decoding="async" />
        ) : (
          <ProductIcon icon={product.ic} />
        )}
        <button type="button" className="qvb" onClick={() => setQuick(product)}>Quick view</button>
      </div>
      <div className="info">
        <h3>{product.n}</h3>
        <small>{product.d}</small>
        <div className="sz">
          {sizes.map(s => (
            <button key={s} type="button" className={s === size ? "on" : undefined} onClick={() => setSize(s)}>
              {s}
            </button>
          ))}
        </div>
        <div className="sw">
          {colours.map(c => (
            <button
              key={c} type="button"
              className={"c" + (c === colour ? " on" : "")}
              style={{ background: CMAP[c.trim().toLowerCase()] || "#8a8fa6" }}
              title={c} aria-label={c}
              onClick={() => setColour(c)}
            />
          ))}
        </div>
        {product.r ? (
          <div className="rt"><span>★ {product.r}</span> ({product.rv}) &nbsp;{product.sd} sold</div>
        ) : null}
        <div className="price">
          {money(+product.p)}
          {off > 0 && (
            <>
              {" "}<s>{money(+product.o!)}</s><em>-{off}%</em>
            </>
          )}
        </div>
        {soldOut ? (
          <div className="low">Sold out</div>
        ) : product.st !== undefined && +product.st <= 8 ? (
          <div className="low">Only {product.st} left</div>
        ) : null}
        <label className="cmp">
          <input
            type="checkbox" aria-label="Compare this product"
            checked={compare.includes(product.n)}
            onChange={e => toggleCompare(product.n, e.target.checked)}
          />{" "}
          Compare
        </label>
        <button type="button" className="btn add" disabled={soldOut} onClick={onAdd}>
          {soldOut ? "Sold out" : added ? "Added" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}

export default function Shop() {
  const {
    products, cur, setCur, query, setQuery, sort, setSort, resetFilters,
    wish, compare, setCompareOpen, setAiOpen,
  } = useStore();
  const [voiceOk, setVoiceOk] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    const SR = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
      .SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    setVoiceOk(!!SR);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products
      .map((p, i) => ({ p, i }))
      .filter(({ p }) =>
        (cur === "saved" ? wish.includes(p.n) : cur !== "all" ? p.cat === cur : true) &&
        p.n.toLowerCase().includes(q)
      );
    const offOf = (p: Product) => (p.o && +p.o > +p.p ? Math.round((1 - +p.p / +p.o) * 100) : 0);
    list.sort((a, b) =>
      sort === "lo" ? +a.p.p - +b.p.p :
      sort === "hi" ? +b.p.p - +a.p.p :
      sort === "rt" ? +(b.p.r || 0) - +(a.p.r || 0) :
      sort === "off" ? offOf(b.p) - offOf(a.p) :
      a.i - b.i
    );
    return list.map(x => x.p);
  }, [products, cur, wish, query, sort]);

  const startVoice = () => {
    type Rec = {
      lang: string; onstart: (() => void) | null; onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null;
      start: () => void;
    };
    type Ctor = new () => Rec;
    const w = window as unknown as { SpeechRecognition?: Ctor; webkitSpeechRecognition?: Ctor };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    try {
      const r = new SR();
      r.lang = "en-US";
      r.onstart = () => setListening(true);
      r.onend = () => setListening(false);
      r.onresult = e => {
        const text = e.results[0][0].transcript.replace(/\.$/, "");
        setQuery(text);
      };
      r.onerror = () => setListening(false);
      r.start();
    } catch { /* unsupported */ }
  };

  return (
    <section id="shop">
      <div className="wrap">
        <h2>Shop the collection</h2>
        <p className="lead">Choose a category, pick your size and colour, then add items to your cart.</p>
        <button className="btn solid" id="aib" type="button" style={{ marginBottom: 18 }} onClick={() => setAiOpen(true)}>
          Ask the AI stylist
        </button>
        <div className="filters" role="group" aria-label="Filter products">
          {CHIPS.map(([f, label]) => (
            <button
              key={f} type="button" className="chip" data-f={f}
              aria-pressed={cur === f} onClick={() => setCur(f)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="toolbar">
          <input
            id="sq" type="search" placeholder="Search products" aria-label="Search products"
            value={query} onChange={e => setQuery(e.target.value)}
          />
          <select id="so" aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value as typeof sort)}>
            <option value="def">Sort: Featured</option>
            <option value="lo">Price: low to high</option>
            <option value="hi">Price: high to low</option>
            <option value="rt">Top rated</option>
            <option value="off">Biggest discount</option>
          </select>
          {voiceOk && (
            <button type="button" className={"rst" + (listening ? " on" : "")} id="mic" onClick={startVoice}>
              Voice
            </button>
          )}
          <button
            type="button" className="rst" id="cmpb"
            disabled={compare.length < 2} onClick={() => setCompareOpen(true)}
          >
            Compare ({compare.length})
          </button>
          <button type="button" className="rst" id="clr" onClick={resetFilters}>Reset</button>
        </div>
        <p className="res" id="cnt2" aria-live="polite">
          Showing {visible.length} of {products.length} products
        </p>
        <div className="grid" id="grid">
          {visible.map((p, i) => <ProductCard key={p.n} product={p} index={i} />)}
        </div>
        {visible.length === 0 && (
          <p id="empty">No products match your search. Try a different word or category.</p>
        )}
      </div>
    </section>
  );
}
