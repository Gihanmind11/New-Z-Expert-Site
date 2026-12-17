"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Toaster } from "sonner";
import {
  AlertTriangle, BarChart3, Boxes, Check, ChevronDown, Download, ExternalLink,
  LayoutDashboard, MessageCircle, Moon, Package, Pencil, Plus, RotateCcw,
  Search, Settings as SettingsIcon, ShoppingBag, Star, Store, Sun, Trash2,
  TrendingUp, Wallet, X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ProductIcon } from "@/lib/icons";
import { money } from "@/lib/utils";
import type { Category, Order, OrderStatus, Product } from "@/lib/types";
import { useStore } from "./StoreProvider";

/* ------------------------------------------------------------------ helpers */

type TabKey = "overview" | "products" | "orders" | "analytics" | "settings";

const CAT_LABELS: Record<Category, string> = { men: "Men", women: "Women", kids: "Kids" };
const CATEGORIES = Object.keys(CAT_LABELS) as Category[];

const STATUS_META: Record<OrderStatus, { label: string; bg: string; fg: string }> = {
  pending: { label: "Pending", bg: "#fef3c7", fg: "#92400e" },
  confirmed: { label: "Confirmed", bg: "#dbeafe", fg: "#1e40af" },
  processing: { label: "Processing", bg: "#e0e7ff", fg: "#3730a3" },
  shipped: { label: "Shipped", bg: "#ccfbf1", fg: "#115e59" },
  delivered: { label: "Delivered", bg: "#dcfce7", fg: "#166534" },
  cancelled: { label: "Cancelled", bg: "#fee2e2", fg: "#991b1b" },
};
const ALL_STATUSES = Object.keys(STATUS_META) as OrderStatus[];

const discountPct = (p: Product) => (p.o && p.o > p.p ? Math.round((1 - p.p / p.o) * 100) : 0);
const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-LK", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function shrink(f: File): Promise<string> {
  return new Promise((ok, no) => {
    const fr = new FileReader();
    fr.onerror = () => no(new Error("read"));
    fr.onload = () => {
      const im = new Image();
      im.onerror = () => no(new Error("image"));
      im.onload = () => {
        const k = Math.min(1, 640 / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        const ctx = c.getContext("2d");
        if (!ctx) return no(new Error("ctx"));
        ctx.drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.78));
      };
      im.src = String(fr.result);
    };
    fr.readAsDataURL(f);
  });
}

function getStats(products: Product[], orders: Order[]) {
  const active = orders.filter(o => o.status !== "cancelled");
  const revenue = active.reduce((a, o) => a + o.total, 0);
  const byCat = CATEGORIES.map(cat => {
    const ps = products.filter(p => p.cat === cat);
    return {
      cat, count: ps.length,
      units: ps.reduce((a, p) => a + (p.st || 0), 0),
      value: ps.reduce((a, p) => a + p.p * (p.st || 0), 0),
    };
  });
  const totalReviews = products.reduce((a, p) => a + (p.rv || 0), 0);
  const avgRating = totalReviews
    ? products.reduce((a, p) => a + (p.r || 0) * (p.rv || 0), 0) / totalReviews
    : 0;
  const lowStock = products
    .filter(p => p.st !== undefined && p.st <= 10)
    .slice()
    .sort((a, b) => (a.st || 0) - (b.st || 0));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const k = dayKey(d);
    const dayOrders = active.filter(o => dayKey(new Date(o.date)) === k);
    return {
      key: k,
      label: d.toLocaleDateString("en-LK", { weekday: "short" }),
      total: dayOrders.reduce((a, o) => a + o.total, 0),
      count: dayOrders.length,
    };
  });
  const bestRated = products
    .filter(p => p.r)
    .slice()
    .sort((a, b) => (b.r || 0) - (a.r || 0) || (b.rv || 0) - (a.rv || 0))
    .slice(0, 5);
  const recentOrders = orders.slice().sort((a, b) => b.date.localeCompare(a.date));
  return {
    active, revenue,
    pendingCount: orders.filter(o => o.status === "pending").length,
    cancelledCount: orders.length - active.length,
    aov: active.length ? Math.round(revenue / active.length) : 0,
    byCat,
    totalReviews, avgRating, lowStock, last7, bestRated, recentOrders,
    inventoryValue: products.reduce((a, p) => a + p.p * (p.st || 0), 0),
    unitsInStock: products.reduce((a, p) => a + (p.st || 0), 0),
  };
}
type Stats = ReturnType<typeof getStats>;

function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return (
    <Badge style={{ background: m.bg, color: m.fg, borderColor: "transparent" }}>{m.label}</Badge>
  );
}

function StockBadge({ p }: { p: Product }) {
  if (p.st === undefined) return <Badge variant="outline">No tracking</Badge>;
  if (p.st === 0) return <Badge style={{ background: "#e5484d", color: "#fff", borderColor: "transparent" }}>Sold out</Badge>;
  if (p.st <= 10) return <Badge style={{ background: "var(--amber)", color: "var(--onamber)", borderColor: "transparent" }}>Low stock</Badge>;
  return <Badge style={{ background: "var(--accent)", color: "#fff", borderColor: "transparent" }}>In stock</Badge>;
}

function KpiCard({ icon, label, value, sub }: { icon: ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="dash-kpi">
      <div className="k-label">{icon}{label}</div>
      <div className="k-value">{value}</div>
      <div className="k-sub">{sub}</div>
    </div>
  );
}

function KpiGrid({ stats, productsCount }: { stats: Stats; productsCount: number }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard icon={<Wallet size={15} />} label="Revenue"
        value={money(stats.revenue)}
        sub={`${stats.active.length} active orders · ${stats.cancelledCount} cancelled`} />
      <KpiCard icon={<ShoppingBag size={15} />} label="Pending orders"
        value={String(stats.pendingCount)}
        sub={`Average order ${money(stats.aov)}`} />
      <KpiCard icon={<Boxes size={15} />} label="Inventory value"
        value={money(stats.inventoryValue)}
        sub={`${stats.unitsInStock} units · ${productsCount} products`} />
      <KpiCard icon={<Star size={15} />} label="Avg rating"
        value={stats.avgRating ? `${stats.avgRating.toFixed(1)} / 5` : "—"}
        sub={`${stats.totalReviews.toLocaleString()} reviews`} />
    </div>
  );
}

/* ------------------------------------------------------------------ shell */

const TAB_META: { key: TabKey; label: string; icon: ReactNode; title: string; sub: string }[] = [
  { key: "overview", label: "Overview", icon: <LayoutDashboard size={18} />, title: "Overview", sub: "Your store at a glance — live from this browser's data." },
  { key: "products", label: "Products", icon: <Package size={18} />, title: "Products", sub: "Add, edit and manage your catalogue. Changes save instantly to this browser." },
  { key: "orders", label: "Orders", icon: <ShoppingBag size={18} />, title: "Orders", sub: "Orders sent from the cart (WhatsApp checkout) in this browser." },
  { key: "analytics", label: "Analytics", icon: <BarChart3 size={18} />, title: "Analytics", sub: "Real numbers from your products and orders — no sample data." },
  { key: "settings", label: "Settings", icon: <SettingsIcon size={18} />, title: "Settings", sub: "WhatsApp, delivery, promo and contact details for the storefront." },
];

export function AdminDashboard() {
  const { orders, products, dark, toggleDark } = useStore();
  const [tab, setTab] = useState<TabKey>("overview");
  const stats = useMemo(() => getStats(products, orders), [products, orders]);
  const meta = TAB_META.find(t => t.key === tab) ?? TAB_META[0];

  const navBadge = (key: TabKey): number =>
    key === "orders" ? stats.pendingCount : key === "analytics" ? stats.lowStock.length : 0;

  return (
    <div className="dash-shell">
      <div className="dash-layout">
        <aside className="dash-side">
          <div className="dash-brand">Z-EXPERT<small>Admin Dashboard</small></div>
          <nav aria-label="Dashboard sections" style={{ display: "grid", gap: 6, marginTop: 18 }}>
            {TAB_META.map(t => (
              <button key={t.key} type="button"
                className={`dash-navbtn${tab === t.key ? " on" : ""}`}
                aria-current={tab === t.key ? "page" : undefined}
                onClick={() => setTab(t.key)}>
                {t.icon}<span>{t.label}</span>
                {navBadge(t.key) > 0 && <span className="dash-nbadge">{navBadge(t.key)}</span>}
              </button>
            ))}
          </nav>
          <div className="dash-foot" style={{ display: "grid", gap: 6, marginTop: 22 }}>
            <Link className="dash-side-link" href="/"><Store size={18} /> View storefront</Link>
            <Link className="dash-side-link" href="/shop"><ShoppingBag size={18} /> Shop page</Link>
          </div>
          <p className="dash-note">
            Changes save in this browser (localStorage) and appear on the storefront immediately.
            Connect a secure backend before launch for multi-device sync.
          </p>
        </aside>

        <main className="dash-main">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
            <div>
              <h1 style={{ margin: "0 0 6px", fontSize: 28 }}>{meta.title}</h1>
              <p style={{ margin: 0, color: "var(--mute)", fontSize: 14 }}>{meta.sub}</p>
            </div>
            <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
              <Button type="button" variant="outline" size="icon" className="dash-rowbtn"
                onClick={toggleDark} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}>
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </Button>
              <Button asChild variant="outline" className="dash-rowbtn">
                <Link href="/"><ExternalLink size={15} /> Storefront</Link>
              </Button>
            </div>
          </div>

          {tab === "overview" && <Overview go={setTab} />}
          {tab === "products" && <AdminProducts />}
          {tab === "orders" && <AdminOrders />}
          {tab === "analytics" && <AdminAnalytics />}
          {tab === "settings" && <AdminSettings />}
        </main>
      </div>
      <Toaster position="bottom-center"
        toastOptions={{ style: { background: "var(--navy)", color: "#fff", border: "1px solid var(--edge)", borderRadius: "999px", fontSize: 14 } }} />
    </div>
  );
}

/* ---------------------------------------------------------------- overview */

function Overview({ go }: { go: (t: TabKey) => void }) {
  const { products, orders } = useStore();
  const stats = useMemo(() => getStats(products, orders), [products, orders]);
  const maxCat = Math.max(1, ...stats.byCat.map(c => c.count));

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <KpiGrid stats={stats} productsCount={products.length} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="dash-card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Recent orders</h2>
            <Button type="button" variant="outline" size="sm" onClick={() => go("orders")}>View all</Button>
          </div>
          {stats.recentOrders.length ? (
            <div style={{ display: "grid", gap: 10 }}>
              {stats.recentOrders.slice(0, 5).map(o => (
                <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <b style={{ fontSize: 14 }}>{o.id}</b>{" "}
                    <span style={{ color: "var(--mute)", fontSize: 12.5 }}>{o.customer.name} · {fmtDateTime(o.date)}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <b style={{ fontSize: 14 }}>{money(o.total)}</b>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "22px 10px", color: "var(--mute)" }}>
              <ShoppingBag size={30} style={{ marginBottom: 8 }} />
              <p style={{ margin: "0 0 12px", fontSize: 14 }}>No orders yet. Orders placed from the cart in this browser will appear here.</p>
              <Button type="button" size="sm" onClick={() => go("orders")}>How orders work</Button>
            </div>
          )}
        </section>

        <section className="dash-card" style={{ padding: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 }}>
            <h2 style={{ margin: 0, fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
              <AlertTriangle size={18} style={{ color: "var(--amber)" }} /> Low stock alerts
            </h2>
            <Button type="button" variant="outline" size="sm" onClick={() => go("products")}>Manage</Button>
          </div>
          {stats.lowStock.length ? (
            <div style={{ display: "grid", gap: 10 }}>
              {stats.lowStock.slice(0, 6).map(p => (
                <div key={p.n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                  <span style={{ fontSize: 14, minWidth: 0 }}>{p.n}</span>
                  <StockBadge p={p} />
                </div>
              ))}
              {stats.lowStock.length > 6 && (
                <p style={{ margin: 0, fontSize: 12.5, color: "var(--mute)" }}>+{stats.lowStock.length - 6} more in Analytics</p>
              )}
            </div>
          ) : (
            <p style={{ margin: 0, color: "var(--mute)", fontSize: 14, padding: "14px 0" }}>All stocked up — nothing at 10 units or below.</p>
          )}
        </section>
      </div>

      <section className="dash-card" style={{ padding: 20 }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>Catalogue by category</h2>
        <div style={{ display: "grid", gap: 16 }}>
          {stats.byCat.map(c => (
            <div key={c.cat}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14, marginBottom: 6, flexWrap: "wrap" }}>
                <b>{CAT_LABELS[c.cat]}</b>
                <span style={{ color: "var(--mute)" }}>
                  {c.count} products · {c.units} in stock · {money(c.value)}
                </span>
              </div>
              <div className="dash-bar-track">
                <div className="dash-bar-fill" style={{ width: `${(c.count / maxCat) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* --------------------------------------------------------------- products */

interface PForm {
  n: string; cat: Category; p: string; o: string; st: string;
  d: string; sz: string; cl: string; nw: boolean; img: string;
}
const EMPTY_P: PForm = { n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false, img: "" };
type PSort = "def" | "name" | "lo" | "hi" | "stock";

function AdminProducts() {
  const { products, saveProducts, showToast } = useStore();
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | Category>("all");
  const [sort, setSort] = useState<PSort>("def");
  const [showForm, setShowForm] = useState(false);
  const [editIdx, setEditIdx] = useState(-1);
  const [form, setForm] = useState<PForm>(EMPTY_P);
  const [error, setError] = useState("");
  const [armIdx, setArmIdx] = useState(-1);
  const armTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rows = products
      .map((p, idx) => ({ p, idx }))
      .filter(({ p }) => catFilter === "all" || p.cat === catFilter)
      .filter(({ p }) => !q || p.n.toLowerCase().includes(q) || (p.d || "").toLowerCase().includes(q) || p.cat.includes(q));
    switch (sort) {
      case "name": return rows.sort((a, b) => a.p.n.localeCompare(b.p.n));
      case "lo": return rows.sort((a, b) => a.p.p - b.p.p);
      case "hi": return rows.sort((a, b) => b.p.p - a.p.p);
      case "stock": return rows.sort((a, b) => (a.p.st ?? 9999) - (b.p.st ?? 9999));
      default: return rows;
    }
  }, [products, search, catFilter, sort]);

  const openForm = () => {
    setForm(EMPTY_P); setEditIdx(-1); setError(""); setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const startEdit = (p: Product, idx: number) => {
    setEditIdx(idx);
    setError("");
    setForm({
      n: p.n, cat: p.cat, p: String(p.p), o: p.o ? String(p.o) : "",
      st: p.st === undefined ? "" : String(p.st), d: p.d || "",
      sz: (p.sz || []).join(", "), cl: (p.cl || []).join(", "),
      nw: !!p.nw, img: p.img || "",
    });
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const closeForm = () => { setShowForm(false); setEditIdx(-1); setForm(EMPTY_P); setError(""); };

  const persist = (list: Product[], okMsg: string) => {
    if (saveProducts(list)) showToast(okMsg);
    else showToast("Saved here, but browser storage is full — remove large photos.");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.n.trim();
    const price = +form.p;
    if (!name) { setError("Product name is required."); return; }
    if (!(price > 0)) { setError("Price must be greater than 0."); return; }
    if (form.st !== "" && +form.st < 0) { setError("Stock cannot be negative."); return; }

    const prev = editIdx >= 0 ? products[editIdx] : null;
    const prod: Product = { n: name, cat: form.cat, p: price, d: form.d.trim() || undefined };
    const old = +form.o;
    if (old > price) prod.o = old;
    if (form.st !== "") prod.st = +form.st;
    if (form.nw) prod.nw = 1;
    const sz = form.sz.split(",").map(t => t.trim()).filter(Boolean);
    if (sz.length) prod.sz = sz;
    const cl = form.cl.split(",").map(t => t.trim()).filter(Boolean);
    if (cl.length) prod.cl = cl;
    if (prev) { prod.r = prev.r; prod.rv = prev.rv; prod.sd = prev.sd; prod.ic = prev.ic; }
    prod.img = form.img.trim() || prev?.img || undefined;
    if (!prod.img && !prod.ic) prod.ic = prod.cat === "women" ? "dress" : "shirt";

    if (editIdx >= 0) persist(products.map((x, i) => (i === editIdx ? prod : x)), `"${name}" updated`);
    else persist([prod, ...products], `"${name}" added`);
    closeForm();
  };

  const onDelete = (idx: number) => {
    if (armIdx !== idx) {
      setArmIdx(idx);
      if (armTimer.current) clearTimeout(armTimer.current);
      armTimer.current = setTimeout(() => setArmIdx(-1), 3000);
      return;
    }
    if (armTimer.current) clearTimeout(armTimer.current);
    setArmIdx(-1);
    const gone = products[idx];
    persist(products.filter((_, i) => i !== idx), `"${gone?.n ?? "Product"}" deleted`);
    if (editIdx === idx) closeForm();
  };

  const stepStock = (idx: number, delta: number) => {
    const target = products[idx];
    if (!target || target.st === undefined) return;
    const nextSt = Math.max(0, target.st + delta);
    if (nextSt === target.st) return;
    persist(products.map((x, i) => (i === idx ? { ...x, st: nextSt } : x)), `${target.n}: ${nextSt} in stock`);
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try { const img = await shrink(f); setForm(fr => ({ ...fr, img })); }
    catch { setError("Could not read that image. Try a JPG or PNG."); }
  };

  const set = (k: keyof PForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="dash-card" style={{ padding: 20 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 0 }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--mute)" }} />
            <Input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 36 }} aria-label="Search products" />
          </div>
          <Select value={sort} onValueChange={v => setSort(v as PSort)}>
            <SelectTrigger aria-label="Sort products" style={{ width: 190 }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="def">Default order</SelectItem>
              <SelectItem value="name">Name A–Z</SelectItem>
              <SelectItem value="lo">Price: low to high</SelectItem>
              <SelectItem value="hi">Price: high to low</SelectItem>
              <SelectItem value="stock">Stock: low first</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" onClick={showForm ? closeForm : openForm}>
            {showForm ? <X size={16} /> : <Plus size={16} />} {showForm ? "Cancel" : "Add product"}
          </Button>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }} role="group" aria-label="Filter by category">
          {(["all", ...CATEGORIES] as const).map(c => (
            <button key={c} type="button" className={`dash-chip${catFilter === c ? " on" : ""}`}
              aria-pressed={catFilter === c} onClick={() => setCatFilter(c)}>
              {c === "all" ? "All" : CAT_LABELS[c]}{" "}
              ({c === "all" ? products.length : products.filter(p => p.cat === c).length})
            </button>
          ))}
        </div>
        <p style={{ margin: "12px 0 0", fontSize: 12.5, color: "var(--mute)" }}>
          Showing {filtered.length} of {products.length} products
        </p>
      </section>

      {showForm && (
        <section className="dash-card" style={{ padding: 20 }}>
          <form ref={formRef} onSubmit={submit} aria-label={editIdx >= 0 ? "Edit product" : "Add product"}>
            <h2 style={{ margin: "0 0 18px", fontSize: 19 }}>
              {editIdx >= 0 ? `Edit: ${products[editIdx]?.n ?? ""}` : "Add new product"}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="dp-n">Product name *</label>
                <Input id="dp-n" placeholder="Product name" required value={form.n} onChange={set("n")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-cat">Category</label>
                <Select value={form.cat} onValueChange={v => setForm(f => ({ ...f, cat: v as Category }))}>
                  <SelectTrigger id="dp-cat"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map(c => <SelectItem key={c} value={c}>{CAT_LABELS[c]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="dash-field">
                <label htmlFor="dp-p">Price (LKR) *</label>
                <Input id="dp-p" type="number" min="1" placeholder="Price" required value={form.p} onChange={set("p")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-o">Old price (optional)</label>
                <Input id="dp-o" type="number" min="1" placeholder="Was price, for discount badge" value={form.o} onChange={set("o")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-st">Stock (0 = sold out)</label>
                <Input id="dp-st" type="number" min="0" placeholder="Stock quantity" value={form.st} onChange={set("st")} />
              </div>
              <div className="dash-field" style={{ gridColumn: "1 / -1" }}>
                <label htmlFor="dp-d">Description</label>
                <Input id="dp-d" placeholder="Fabric and fit, e.g. Cotton, regular fit" value={form.d} onChange={set("d")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-sz">Sizes (comma separated)</label>
                <Input id="dp-sz" placeholder="S, M, L, XL" value={form.sz} onChange={set("sz")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-cl">Colours (comma separated)</label>
                <Input id="dp-cl" placeholder="Navy, White, Black" value={form.cl} onChange={set("cl")} />
              </div>
              <div className="dash-field">
                <label htmlFor="dp-img">Photo URL or upload</label>
                <Input id="dp-img" placeholder="https://… or upload below" value={form.img.startsWith("data:") ? "" : form.img}
                  onChange={e => setForm(f => ({ ...f, img: e.target.value }))} />
                <Input type="file" accept="image/*" aria-label="Upload product photo"
                  style={{ marginTop: 8 }} onChange={e => onFile(e.target.files?.[0])} />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap", marginTop: 16 }}>
              <label htmlFor="dp-nw" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer" }}>
                <Checkbox id="dp-nw" checked={form.nw}
                  onCheckedChange={v => setForm(f => ({ ...f, nw: v === true }))} />
                Show “New” badge
              </label>
              {form.img ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={form.img} alt="Product preview" style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10, border: "1px solid var(--line)" }} />
              ) : (
                <span className="dash-thumb"><ProductIcon icon={form.cat === "women" ? "dress" : "shirt"} /></span>
              )}
            </div>

            {error && (
              <p role="alert" style={{ margin: "16px 0 0", padding: "10px 14px", borderRadius: 10, background: "#fee2e2", color: "#991b1b", fontSize: 13.5 }}>
                {error}
              </p>
            )}

            <div style={{ display: "flex", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
              <Button type="submit"><Check size={16} /> {editIdx >= 0 ? "Save changes" : "Add product"}</Button>
              <Button type="button" variant="outline" onClick={closeForm}>Cancel</Button>
            </div>
          </form>
        </section>
      )}

      <section className="dash-card" style={{ padding: 20 }}>
        {filtered.length ? (
          <div className="dash-tablewrap">
            <table style={{ minWidth: 820 }}>
              <thead>
                <tr>
                  <th>Product</th><th>Category</th><th>Price</th><th>Rating</th><th>Stock</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(({ p, idx }) => (
                  <tr key={`${p.n}-${idx}`} style={editIdx === idx && showForm ? { background: "color-mix(in srgb,var(--amber) 14%,transparent)" } : undefined}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                        <span className="dash-thumb">
                          {p.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={p.img} alt="" />
                          ) : (
                            <ProductIcon icon={p.ic} />
                          )}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <b style={{ overflowWrap: "anywhere" }}>{p.n}</b>
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 3 }}>
                            {p.nw === 1 && <Badge style={{ background: "var(--amber)", color: "var(--onamber)", borderColor: "transparent" }}>New</Badge>}
                            {discountPct(p) > 0 && <Badge style={{ background: "#e5484d", color: "#fff", borderColor: "transparent" }}>−{discountPct(p)}%</Badge>}
                          </div>
                          {p.d && <div style={{ fontSize: 12, color: "var(--mute)" }}>{p.d}</div>}
                        </div>
                      </div>
                    </td>
                    <td><Badge variant="outline">{CAT_LABELS[p.cat]}</Badge></td>
                    <td>
                      <b>{money(p.p)}</b>
                      {p.o && p.o > p.p && (
                        <div style={{ fontSize: 12, textDecoration: "line-through", color: "var(--mute)" }}>{money(p.o)}</div>
                      )}
                    </td>
                    <td>
                      {p.r ? (
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap" }}>
                          <Star size={14} fill="currentColor" style={{ color: "#f59e0b" }} />
                          {p.r.toFixed(1)}{p.rv ? <span style={{ color: "var(--mute)" }}>({p.rv})</span> : null}
                        </span>
                      ) : <span style={{ color: "var(--mute)" }}>—</span>}
                    </td>
                    <td>
                      {p.st === undefined ? (
                        <span title="No stock tracking — set stock via Edit">∞</span>
                      ) : (
                        <div style={{ display: "grid", gap: 6, justifyItems: "start" }}>
                          <span className="dash-stepper">
                            <button type="button" aria-label={`Decrease stock of ${p.n}`} disabled={p.st <= 0}
                              onClick={() => stepStock(idx, -1)}>−</button>
                            <b style={{ minWidth: 26, textAlign: "center" }}>{p.st}</b>
                            <button type="button" aria-label={`Increase stock of ${p.n}`}
                              onClick={() => stepStock(idx, 1)}>+</button>
                          </span>
                          <StockBadge p={p} />
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 8, flexWrap: "nowrap" }}>
                        <Button type="button" size="sm" variant="outline" onClick={() => startEdit(p, idx)}>
                          <Pencil size={14} /> Edit
                        </Button>
                        <Button type="button" size="sm" variant={armIdx === idx ? "destructive" : "outline"}
                          onClick={() => onDelete(idx)}>
                          <Trash2 size={14} /> {armIdx === idx ? "Confirm?" : "Delete"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: "center", padding: "36px 16px", color: "var(--mute)" }}>
            <Package size={40} style={{ marginBottom: 10 }} />
            <h3 style={{ margin: "0 0 6px", color: "var(--text)" }}>No products found</h3>
            <p style={{ margin: "0 0 16px", fontSize: 14 }}>Try a different search, or add a new product.</p>
            <Button type="button" size="sm" onClick={openForm}><Plus size={15} /> Add product</Button>
          </div>
        )}
      </section>
    </div>
  );
}

/* ----------------------------------------------------------------- orders */

function waCustomer(phone: string, text: string) {
  let ph = phone.replace(/\D/g, "");
  if (ph.startsWith("0")) ph = "94" + ph.slice(1);
  return `https://wa.me/${ph}?text=${encodeURIComponent(text)}`;
}

function downloadOrdersCSV(orders: Order[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Order ID", "Date", "Customer", "Phone", "Address", "Items", "Subtotal", "Discount", "Delivery", "Total", "Payment", "Status"],
    ...orders.map(o => [
      o.id, o.date, o.customer.name, o.customer.phone, o.customer.address,
      o.lines.map(l => `${l.q} x ${l.n} (${l.s}, ${l.c})`).join("; "),
      o.subtotal, o.discount, o.delivery, o.total, o.payment, o.status,
    ]),
  ];
  const csv = rows.map(r => r.map(esc).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `z-expert-orders-${dayKey(new Date())}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminOrders() {
  const { orders, updateOrderStatus, deleteOrder, showToast } = useStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [armId, setArmId] = useState<string | null>(null);

  const sorted = useMemo(() => orders.slice().sort((a, b) => b.date.localeCompare(a.date)), [orders]);
  const filtered = sorted.filter(o => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    const q = search.trim().toLowerCase();
    return !q
      || o.id.toLowerCase().includes(q)
      || o.customer.name.toLowerCase().includes(q)
      || o.customer.phone.includes(q);
  });

  const changeStatus = (o: Order, status: OrderStatus) => {
    updateOrderStatus(o.id, status);
    showToast(status === "cancelled"
      ? `${o.id} cancelled — stock restored`
      : `${o.id} marked ${STATUS_META[status].label}`);
  };

  const onDelete = (id: string) => {
    if (armId !== id) { setArmId(id); setTimeout(() => setArmId(cur => (cur === id ? null : cur)), 3000); return; }
    setArmId(null);
    deleteOrder(id);
    showToast(`${id} deleted`);
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="dash-card" style={{ padding: 20 }}>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1 1 220px", minWidth: 0 }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--mute)" }} />
            <Input placeholder="Search order ID, customer or phone…" value={search}
              onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} aria-label="Search orders" />
          </div>
          <Button type="button" variant="outline" disabled={!orders.length}
            onClick={() => downloadOrdersCSV(filtered)}>
            <Download size={16} /> Export CSV
          </Button>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }} role="group" aria-label="Filter by status">
          <button type="button" className={`dash-chip${statusFilter === "all" ? " on" : ""}`}
            aria-pressed={statusFilter === "all"} onClick={() => setStatusFilter("all")}>
            All ({orders.length})
          </button>
          {ALL_STATUSES.map(s => {
            const n = orders.filter(o => o.status === s).length;
            return (
              <button key={s} type="button" className={`dash-chip${statusFilter === s ? " on" : ""}`}
                aria-pressed={statusFilter === s} onClick={() => setStatusFilter(s)}>
                {STATUS_META[s].label} ({n})
              </button>
            );
          })}
        </div>
      </section>

      {filtered.length ? (
        <div style={{ display: "grid", gap: 14 }}>
          {filtered.map(o => {
            const open = expandedId === o.id;
            return (
              <section key={o.id} className="dash-card" style={{ padding: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 14, flexWrap: "wrap" }}>
                  <div style={{ minWidth: 0 }}>
                    <b>{o.id}</b>{" "}
                    <span style={{ color: "var(--mute)", fontSize: 12.5 }}>{fmtDateTime(o.date)}</span>
                    <div style={{ fontSize: 14, marginTop: 4 }}>
                      {o.customer.name} · {o.customer.phone}
                      <span style={{ color: "var(--mute)" }}> · {o.lines.reduce((a, l) => a + l.q, 0)} items · {o.payment}</span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                    <b style={{ fontSize: 17 }}>{money(o.total)}</b>
                    <StatusBadge status={o.status} />
                  </div>
                </div>

                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginTop: 14 }}>
                  <Select value={o.status} onValueChange={v => changeStatus(o, v as OrderStatus)}>
                    <SelectTrigger aria-label={`Status for order ${o.id}`} style={{ width: 160, minHeight: 38 }}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ALL_STATUSES.map(s => <SelectItem key={s} value={s}>{STATUS_META[s].label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                  <Button asChild type="button" size="sm" variant="outline">
                    <a href={waCustomer(o.customer.phone, `Hi ${o.customer.name}, this is Z-Expert Clothing about your order ${o.id} (${STATUS_META[o.status].label}).`)}
                      target="_blank" rel="noopener noreferrer">
                      <MessageCircle size={14} /> WhatsApp customer
                    </a>
                  </Button>
                  <Button type="button" size="sm" variant="outline" aria-expanded={open}
                    onClick={() => setExpandedId(open ? null : o.id)}>
                    <ChevronDown size={15} style={{ transform: open ? "rotate(180deg)" : undefined, transition: "transform .2s" }} />
                    {open ? "Hide details" : "Details"}
                  </Button>
                  <Button type="button" size="sm" variant={armId === o.id ? "destructive" : "outline"}
                    onClick={() => onDelete(o.id)}>
                    <Trash2 size={14} /> {armId === o.id ? "Confirm delete?" : "Delete"}
                  </Button>
                </div>

                {open && (
                  <div style={{ marginTop: 16, borderTop: "1px solid var(--line)", paddingTop: 14, display: "grid", gap: 14 }}>
                    <div style={{ display: "grid", gap: 6, fontSize: 14 }}>
                      {o.lines.map((l, i) => (
                        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                          <span>{l.q} × {l.n} <span style={{ color: "var(--mute)" }}>(Size {l.s}, {l.c})</span></span>
                          <b>{money(l.p * l.q)}</b>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "grid", gap: 4, fontSize: 13.5, color: "var(--mute)", maxWidth: 340 }}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{money(o.subtotal)}</span></div>
                      {o.discount > 0 && (
                        <div style={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><span>−{money(o.discount)}</span></div>
                      )}
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <span>Delivery</span><span>{o.delivery ? money(o.delivery) : "Free"}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text)", fontWeight: 700, fontSize: 15 }}>
                        <span>Total</span><span>{money(o.total)}</span>
                      </div>
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, color: "var(--mute)" }}>
                      <b style={{ color: "var(--text)" }}>Delivery address:</b> {o.customer.address}
                    </p>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      ) : (
        <section className="dash-card" style={{ padding: "36px 20px", textAlign: "center", color: "var(--mute)" }}>
          <ShoppingBag size={40} style={{ marginBottom: 10 }} />
          <h3 style={{ margin: "0 0 8px", color: "var(--text)" }}>
            {orders.length ? "No orders match your filters" : "No orders yet"}
          </h3>
          <p style={{ margin: 0, fontSize: 14, maxWidth: 520, marginInline: "auto" }}>
            {orders.length
              ? "Try a different search or status filter."
              : "When a customer sends an order from the cart (WhatsApp checkout) in this browser, it is recorded here automatically and stock is reduced."}
          </p>
        </section>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- analytics */

function AdminAnalytics() {
  const { products, orders } = useStore();
  const stats = useMemo(() => getStats(products, orders), [products, orders]);
  const maxDay = Math.max(1, ...stats.last7.map(d => d.total));
  const maxCatUnits = Math.max(1, ...stats.byCat.map(c => c.units));

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <KpiGrid stats={stats} productsCount={products.length} />

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="dash-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 4px", fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
            <TrendingUp size={18} style={{ color: "var(--accent)" }} /> Revenue — last 7 days
          </h2>
          <p style={{ margin: "0 0 8px", fontSize: 12.5, color: "var(--mute)" }}>
            From recorded orders (cancelled excluded).
          </p>
          <div className="dash-chart" role="img"
            aria-label={`Revenue by day: ${stats.last7.map(d => `${d.label} ${money(d.total)}`).join(", ")}`}>
            {stats.last7.map(d => (
              <div key={d.key} className="dash-chart-col" title={`${d.label}: ${money(d.total)} (${d.count} orders)`}>
                <span style={{ fontSize: 11, color: "var(--mute)", fontWeight: 700 }}>
                  {d.total ? money(d.total).replace("LKR ", "") : "0"}
                </span>
                <div className={`dash-chart-bar${d.total ? "" : " zero"}`}
                  style={{ height: d.total ? `${Math.max(8, (d.total / maxDay) * 100)}%` : "3px" }} />
                <span style={{ fontSize: 11.5, color: "var(--mute)" }}>{d.label}</span>
              </div>
            ))}
          </div>
          {!stats.last7.some(d => d.total > 0) && (
            <p style={{ margin: "10px 0 0", fontSize: 13, color: "var(--mute)" }}>
              No order revenue in the last 7 days yet — place a test order from the storefront cart to see this chart fill up.
            </p>
          )}
        </section>

        <section className="dash-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>Orders by status</h2>
          <div style={{ display: "grid", gap: 12 }}>
            {ALL_STATUSES.map(s => {
              const list = orders.filter(o => o.status === s);
              const rev = s === "cancelled" ? 0 : list.reduce((a, o) => a + o.total, 0);
              return (
                <div key={s} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontSize: 14 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: 99, background: STATUS_META[s].bg, border: `2px solid ${STATUS_META[s].fg}`, flex: "none" }} />
                    {STATUS_META[s].label}
                  </span>
                  <span style={{ color: "var(--mute)" }}>{list.length} orders{s !== "cancelled" && list.length ? ` · ${money(rev)}` : ""}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="dash-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 18 }}>Stock value by category</h2>
          <div style={{ display: "grid", gap: 16 }}>
            {stats.byCat.map(c => (
              <div key={c.cat}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 14, marginBottom: 6, flexWrap: "wrap" }}>
                  <b>{CAT_LABELS[c.cat]}</b>
                  <span style={{ color: "var(--mute)" }}>{c.units} units · {money(c.value)}</span>
                </div>
                <div className="dash-bar-track">
                  <div className="dash-bar-fill" style={{ width: `${(c.units / maxCatUnits) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p style={{ margin: "14px 0 0", fontSize: 12.5, color: "var(--mute)" }}>
            Total inventory {money(stats.inventoryValue)} across {products.length} products.
          </p>
        </section>

        <section className="dash-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
            <Star size={18} style={{ color: "#f59e0b" }} /> Best rated products
          </h2>
          {stats.bestRated.length ? (
            <div style={{ display: "grid", gap: 10 }}>
              {stats.bestRated.map(p => (
                <div key={p.n} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, borderBottom: "1px solid var(--line)", paddingBottom: 10 }}>
                  <span style={{ fontSize: 14, minWidth: 0 }}>{p.n}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13.5, whiteSpace: "nowrap" }}>
                    <Star size={14} fill="currentColor" style={{ color: "#f59e0b" }} />
                    <b>{p.r!.toFixed(1)}</b>
                    <span style={{ color: "var(--mute)" }}>({p.rv ?? 0} reviews)</span>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ margin: 0, fontSize: 14, color: "var(--mute)" }}>No ratings yet.</p>
          )}
        </section>
      </div>

      <section className="dash-card" style={{ padding: 20 }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18, display: "flex", alignItems: "center", gap: 8 }}>
          <AlertTriangle size={18} style={{ color: "var(--amber)" }} /> Low stock alerts ({stats.lowStock.length})
        </h2>
        {stats.lowStock.length ? (
          <div className="dash-tablewrap">
            <table style={{ minWidth: 560 }}>
              <thead><tr><th>Product</th><th>Category</th><th>Stock</th><th>Stock value</th><th>Status</th></tr></thead>
              <tbody>
                {stats.lowStock.map(p => (
                  <tr key={p.n}>
                    <td><b>{p.n}</b></td>
                    <td>{CAT_LABELS[p.cat]}</td>
                    <td>{p.st}</td>
                    <td>{money(p.p * (p.st || 0))}</td>
                    <td><StockBadge p={p} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ margin: 0, fontSize: 14, color: "var(--mute)" }}>Everything is above 10 units. Nice and healthy.</p>
        )}
      </section>
    </div>
  );
}

/* --------------------------------------------------------------- settings */

function DashField({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="dash-field">
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

function AdminSettings() {
  const { cfg, fee, freeOver, saveSettings, showToast } = useStore();
  const formFromStore = () => ({
    phone: cfg.phone.replace(/^94/, "0"), email: cfg.email, facebook: cfg.facebook,
    hours: cfg.hours, promo: cfg.promo, pct: String(Math.round(cfg.promoPct * 100)),
    fee: String(fee), free: String(freeOver),
  });
  const [form, setForm] = useState(formFromStore);
  const [error, setError] = useState("");
  const [armReset, setArmReset] = useState(false);

  // Keep the form in sync with the store (loaded async from localStorage, and after each save).
  // cfg/fee/freeOver only change on save, so typing is never clobbered.
  useEffect(() => { setForm(formFromStore()); }, [cfg, fee, freeOver]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const save = () => {
    let ph = form.phone.replace(/\D/g, "");
    if (ph.startsWith("0")) ph = "94" + ph.slice(1);
    if (ph.length < 11) { setError("Please enter a valid WhatsApp number (e.g. 0775618752)."); return; }
    setError("");
    const pct = Math.min(90, Math.max(0, +form.pct || 0));
    const ok = saveSettings({
      cfg: {
        phone: ph,
        email: form.email.trim() || cfg.email,
        facebook: form.facebook.trim() || cfg.facebook,
        hours: form.hours.trim() || cfg.hours,
        promo: (form.promo.trim() || cfg.promo).toUpperCase(),
        promoPct: pct / 100,
      },
      fee: Math.max(0, +form.fee || 0),
      freeOver: Math.max(0, +form.free || 0),
    });
    showToast(ok ? "Settings saved — storefront updated" : "Saved here, but browser storage is full.");
  };

  const resetAll = () => {
    if (!armReset) { setArmReset(true); setTimeout(() => setArmReset(false), 4000); return; }
    ["zx-store", "zx-orders", "zx-cart", "zx-wish", "zx-cust", "zx-spin"].forEach(k => {
      try { localStorage.removeItem(k); } catch { /* noop */ }
    });
    location.reload();
  };

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="dash-card" style={{ padding: 20 }}>
        <h2 style={{ margin: "0 0 4px", fontSize: 18 }}>Contact information</h2>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "var(--mute)" }}>Used on the storefront for WhatsApp ordering and contact links.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DashField id="ds-phone" label="WhatsApp number">
            <Input id="ds-phone" placeholder="0775618752" value={form.phone} onChange={set("phone")} />
          </DashField>
          <DashField id="ds-email" label="Email">
            <Input id="ds-email" type="email" placeholder="hello@example.com" value={form.email} onChange={set("email")} />
          </DashField>
          <DashField id="ds-fb" label="Facebook page">
            <Input id="ds-fb" placeholder="https://facebook.com/" value={form.facebook} onChange={set("facebook")} />
          </DashField>
        </div>

        <h2 style={{ margin: "26px 0 4px", fontSize: 18 }}>Delivery & promo</h2>
        <p style={{ margin: "0 0 18px", fontSize: 13, color: "var(--mute)" }}>Delivery fee, free-delivery threshold and promo code shown at checkout.</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <DashField id="ds-fee" label="Delivery fee (LKR)">
            <Input id="ds-fee" type="number" min="0" placeholder="400" value={form.fee} onChange={set("fee")} />
          </DashField>
          <DashField id="ds-free" label="Free delivery over (LKR)">
            <Input id="ds-free" type="number" min="0" placeholder="10000" value={form.free} onChange={set("free")} />
          </DashField>
          <DashField id="ds-promo" label="Promo code">
            <Input id="ds-promo" placeholder="ZEXPERT10" value={form.promo} onChange={set("promo")} style={{ textTransform: "uppercase" }} />
          </DashField>
          <DashField id="ds-pct" label="Discount % (0–90)">
            <Input id="ds-pct" type="number" min="0" max="90" placeholder="10" value={form.pct} onChange={set("pct")} />
          </DashField>
        </div>

        <div className="dash-field" style={{ marginTop: 16, maxWidth: 560 }}>
          <label htmlFor="ds-hours">Opening hours</label>
          <Input id="ds-hours" placeholder="Mon to Sat, 9:00 AM to 7:00 PM" value={form.hours} onChange={set("hours")} />
        </div>

        {error && (
          <p role="alert" style={{ margin: "16px 0 0", padding: "10px 14px", borderRadius: 10, background: "#fee2e2", color: "#991b1b", fontSize: 13.5 }}>
            {error}
          </p>
        )}

        <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginTop: 22 }}>
          <Button type="button" onClick={save}><Check size={16} /> Save changes</Button>
          <span style={{ fontSize: 12.5, color: "var(--mute)" }}>Applies to the storefront in this browser immediately.</span>
        </div>
      </section>

      <section className="dash-card" style={{ padding: 20 }}>
        <h2 style={{ margin: "0 0 14px", fontSize: 18 }}>Currently live on the storefront</h2>
        <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "var(--mute)" }}>WhatsApp</span><b>+{cfg.phone}</b>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "var(--mute)" }}>Email</span><b>{cfg.email}</b>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "var(--mute)" }}>Promo</span><b>{cfg.promo} (−{Math.round(cfg.promoPct * 100)}%)</b>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "var(--mute)" }}>Delivery</span><b>{money(fee)} · free over {money(freeOver)}</b>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
            <span style={{ color: "var(--mute)" }}>Opening hours</span><b>{cfg.hours}</b>
          </div>
        </div>
      </section>

      <section className="dash-card" style={{ padding: 20, borderColor: "rgba(229,72,77,.45)" }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 18, color: "#e5484d" }}>Danger zone</h2>
        <p style={{ margin: "0 0 16px", fontSize: 13.5, color: "var(--mute)", maxWidth: 560 }}>
          Reset all local data — products, settings, orders, cart and wishlist saved in this browser
          go back to the catalogue defaults. This cannot be undone.
        </p>
        <Button type="button" variant={armReset ? "destructive" : "outline"} onClick={resetAll}>
          <RotateCcw size={15} /> {armReset ? "Tap again to confirm reset" : "Reset all local data"}
        </Button>
      </section>
    </div>
  );
}
