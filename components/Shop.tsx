"use client";

import { useEffect, useMemo, useState } from "react";
import { CMAP } from "@/lib/data";
import { ProductIcon } from "@/lib/icons";
import type { Product, SortKey } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { burst, bumpCartBadge, money } from "@/lib/utils";
import { useStore } from "./StoreProvider";

const CHIPS = [
  ["all", "All"], ["men", "Men"], ["women", "Women"], ["kids", "Kids"], ["saved", "Saved"],
] as const;

const COLOUR_FILTERS = [
  ["all", "All Colours"],
  ["black", "Black"],
  ["white", "White"],
  ["navy", "Navy"],
  ["olive", "Olive"],
  ["sand", "Sand"],
  ["grey", "Grey"],
] as const;

const PRICE_FILTERS = [
  ["all", "All Prices"],
  ["under2000", "Under LKR 2,000"],
  ["2000-4000", "LKR 2,000 - 4,000"],
  ["4000-6000", "LKR 4,000 - 6,000"],
  ["above6000", "Above LKR 6,000"],
] as const;

function sizesOf(p: Product) {
  return p.sz && p.sz.length ? p.sz : p.cat === "kids" ? ["4", "6", "8", "10"] : ["S", "M", "L", "XL"];
}
function coloursOf(p: Product) {
  return p.cl && p.cl.length ? p.cl : ["Navy", "White", "Sand", "Olive"];
}

function ProductCard({ product, index = 0, showModelView = false }: { product: Product; index?: number; showModelView?: boolean }) {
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
    <Card role="article" className="item" style={{ animationDelay: Math.min(index, 8) * 45 + "ms" }}>
      <div className="pic">
        {product.nw ? <Badge className="tag">New</Badge> : null}
        {showModelView && <Badge className="tag model-badge">Model View</Badge>}
        <Button
          type="button" variant="ghost" size="icon" className="hrt" aria-label="Save to wishlist" aria-pressed={saved}
          onClick={() => toggleWish(product.n)}
        >
          {saved ? "♥" : "♡"}
        </Button>
        {product.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img 
            src={product.img} 
            alt={product.n} 
            loading="lazy" 
            decoding="async" 
            className={showModelView ? "model-view" : ""}
          />
        ) : (
          <ProductIcon icon={product.ic} />
        )}
        <Button type="button" variant="secondary" size="sm" className="qvb" onClick={() => setQuick(product)}>Quick view</Button>
      </div>
      <CardContent className="info">
        <h3>{product.n}</h3>
        <small>{product.d}</small>
        <div className="sz">
          {sizes.map(s => (
            <Button key={s} type="button" size="sm" variant={s === size ? "default" : "outline"} className={s === size ? "on" : undefined} onClick={() => setSize(s)}>
              {s}
            </Button>
          ))}
        </div>
        <div className="sw">
          {colours.map(c => (
            <Button
              key={c} type="button" size="icon" variant="outline"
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
          <Checkbox
            className="cmp-check" aria-label="Compare this product"
            checked={compare.includes(product.n)}
            onCheckedChange={v => toggleCompare(product.n, v === true)}
          />{" "}
          Compare
        </label>
        <Button type="button" variant="default" className="btn add" disabled={soldOut} onClick={onAdd}>
          {soldOut ? "Sold out" : added ? "Added" : "Add to cart"}
        </Button>
      </CardContent>
    </Card>
  );
}

export default function Shop() {
  const {
    products, cur, setCur, query, setQuery, sort, setSort, resetFilters,
    wish, compare, setCompareOpen, setAiOpen,
  } = useStore();
  const [voiceOk, setVoiceOk] = useState(false);
  const [listening, setListening] = useState(false);
  const [colourFilter, setColourFilter] = useState("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [showModelView, setShowModelView] = useState(false);

  useEffect(() => {
    const SR = (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
      .SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    setVoiceOk(!!SR);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = products
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => {
        // Category filter
        if (cur === "saved" && !wish.includes(p.n)) return false;
        if (cur !== "all" && cur !== "saved" && p.cat !== cur) return false;
        
        // Search filter (name, description, category)
        const searchText = `${p.n} ${p.d || ""} ${p.cat}`.toLowerCase();
        if (q && !searchText.includes(q)) return false;
        
        // Colour filter
        if (colourFilter !== "all") {
          const colours = coloursOf(p).map(c => c.toLowerCase());
          if (!colours.some(c => c.includes(colourFilter))) return false;
        }
        
        // Price filter
        if (priceFilter !== "all") {
          const price = +p.p;
          if (priceFilter === "under2000" && price >= 2000) return false;
          if (priceFilter === "2000-4000" && (price < 2000 || price >= 4000)) return false;
          if (priceFilter === "4000-6000" && (price < 4000 || price >= 6000)) return false;
          if (priceFilter === "above6000" && price < 6000) return false;
        }
        
        return true;
      });
    
    const offOf = (p: Product) => (p.o && +p.o > +p.p ? Math.round((1 - +p.p / +p.o) * 100) : 0);
    list.sort((a, b) =>
      sort === "lo" ? +a.p.p - +b.p.p :
      sort === "hi" ? +b.p.p - +a.p.p :
      sort === "rt" ? +(b.p.r || 0) - +(a.p.r || 0) :
      sort === "off" ? offOf(b.p) - offOf(a.p) :
      a.i - b.i
    );
    return list.map(x => x.p);
  }, [products, cur, wish, query, sort, colourFilter, priceFilter]);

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
        <Button variant="default" className="btn solid" id="aib" type="button" style={{ marginBottom: 18 }} onClick={() => setAiOpen(true)}>
          Ask the AI stylist
        </Button>
        <div className="filters" role="group" aria-label="Filter products">
          {CHIPS.map(([f, label]) => (
            <Button
              key={f} type="button" variant={cur === f ? "default" : "outline"} className="chip" data-f={f}
              aria-pressed={cur === f} onClick={() => setCur(f)}
            >
              {label}
            </Button>
          ))}
        </div>
        <div className="toolbar">
          <Input
            id="sq" type="search" placeholder="Search by name, colour, or category" aria-label="Search products"
            value={query} onChange={e => setQuery(e.target.value)}
          />
          <Select value={sort} onValueChange={v => setSort(v as SortKey)}>
            <SelectTrigger id="so" className="toolbar-select" aria-label="Sort products">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="def">Sort: Featured</SelectItem>
              <SelectItem value="lo">Price: low to high</SelectItem>
              <SelectItem value="hi">Price: high to low</SelectItem>
              <SelectItem value="rt">Top rated</SelectItem>
              <SelectItem value="off">Biggest discount</SelectItem>
            </SelectContent>
          </Select>
          <Select value={colourFilter} onValueChange={setColourFilter}>
            <SelectTrigger className="toolbar-select" aria-label="Filter by colour">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {COLOUR_FILTERS.map(([val, label]) => (
                <SelectItem key={val} value={val}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={priceFilter} onValueChange={setPriceFilter}>
            <SelectTrigger className="toolbar-select" aria-label="Filter by price">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PRICE_FILTERS.map(([val, label]) => (
                <SelectItem key={val} value={val}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {voiceOk && (
            <Button type="button" variant="outline" className={"rst" + (listening ? " on" : "")} id="mic" onClick={startVoice}>
              Voice
            </Button>
          )}
          <Button
            type="button" variant="outline" className="rst" id="cmpb"
            disabled={compare.length < 2} onClick={() => setCompareOpen(true)}
          >
            Compare ({compare.length})
          </Button>
          <Button
            type="button" 
            variant="outline" 
            className={"rst" + (showModelView ? " on" : "")} 
            onClick={() => setShowModelView(!showModelView)}
            title="Toggle on-body model view"
          >
            Model View
          </Button>
          <Button 
            type="button" 
            variant="outline" 
            className="rst" 
            id="clr" 
            onClick={() => {
              resetFilters();
              setColourFilter("all");
              setPriceFilter("all");
            }}
          >
            Reset
          </Button>
        </div>
        <p className="res" id="cnt2" aria-live="polite">
          Showing {visible.length} of {products.length} products
        </p>
        <div className="grid" id="grid">
          {visible.map((p, i) => <ProductCard key={p.n} product={p} index={i} showModelView={showModelView} />)}
        </div>
        {visible.length === 0 && (
          <p id="empty">No products match your search. Try a different word or category.</p>
        )}
      </div>
    </section>
  );
}
