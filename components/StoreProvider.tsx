"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from "react";
import { toast as sonnerToast } from "sonner";
import {
  DEFAULT_CFG, DEFAULT_FEE, DEFAULT_FREE_OVER, DEFAULT_PRODUCTS,
  PALETTES, PALETTE_VARS, SPIN_PRIZES,
} from "@/lib/data";
import type {
  CartLine, Order, OrderStatus, Product, ShopCfg, ShopSettings, SortKey,
} from "@/lib/types";

interface StoreCtx {
  products: Product[];
  /** Replace the product list and persist it (zx-store). Returns false if browser storage failed. */
  saveProducts: (list: Product[]) => boolean;
  /** Merge + persist shop settings (zx-store). Returns false if browser storage failed. */
  saveSettings: (s: ShopSettings) => boolean;
  orders: Order[];
  recordOrder: (o: Omit<Order, "id" | "date" | "status">) => Order;
  updateOrderStatus: (id: string, status: OrderStatus) => void;
  deleteOrder: (id: string) => void;
  cfg: ShopCfg;
  fee: number;
  freeOver: number;
  waLink: (text: string) => string;
  share: (title: string, text: string) => void;

  cart: CartLine[];
  cartCount: number;
  addLine: (line: CartLine) => void;
  changeQty: (index: number, delta: number) => void;
  disc: number;
  setDisc: (v: number) => void;
  freeDelivery: boolean;

  wish: string[];
  toggleWish: (name: string) => void;
  compare: string[];
  toggleCompare: (name: string, checked: boolean) => void;

  cur: string;
  setCur: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
  sort: SortKey;
  setSort: (v: SortKey) => void;
  resetFilters: () => void;

  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  quick: Product | null;
  setQuick: (p: Product | null) => void;
  compareOpen: boolean;
  setCompareOpen: (v: boolean) => void;
  spinOpen: boolean;
  setSpinOpen: (v: boolean) => void;
  spinPrizeIdx: number | null;
  applySpinPrize: (i: number) => void;
  aiOpen: boolean;
  setAiOpen: (v: boolean) => void;
  adminOpen: boolean;
  setAdminOpen: (v: boolean) => void;
  adminVisible: boolean;

  dark: boolean;
  toggleDark: () => void;
  paletteIdx: number;
  setPalette: (i: number) => void;

  showToast: (t: string) => void;
}

const Ctx = createContext<StoreCtx | null>(null);

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

const load = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, v: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* full/blocked */ }
};

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [cfg, setCfg] = useState<ShopCfg>(DEFAULT_CFG);
  const [fee, setFee] = useState(DEFAULT_FEE);
  const [freeOver, setFreeOver] = useState(DEFAULT_FREE_OVER);

  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wish, setWish] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [disc, setDisc] = useState(0);
  const [freeDelivery, setFreeDelivery] = useState(false);
  const [spinPrizeIdx, setSpinPrizeIdx] = useState<number | null>(null);

  const [cur, setCur] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("def");

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quick, setQuick] = useState<Product | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [spinOpen, setSpinOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminVisible, setAdminVisible] = useState(false);

  const [dark, setDark] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const loaded = useRef(false);

  const showToast = useCallback((t: string) => {
    sonnerToast(t, { duration: 1600 });
  }, []);

  const applySpinValues = useCallback((i: number) => {
    const prize = SPIN_PRIZES[i];
    if (!prize) return;
    if (prize[2]) setFreeDelivery(true);
    else setDisc(prev => Math.max(prev, prize[1]));
  }, []);

  /* ---- initial load from localStorage (client only) ---- */
  useEffect(() => {
    const stored = load<{ products?: Product[]; settings?: ShopSettings }>("zx-store", {});
    if (Array.isArray(stored.products) && stored.products.length) setProducts(stored.products);
    if (stored.settings) {
      if (stored.settings.cfg) setCfg({ ...DEFAULT_CFG, ...stored.settings.cfg });
      if (stored.settings.fee !== undefined) setFee(+stored.settings.fee);
      if (stored.settings.freeOver !== undefined) setFreeOver(+stored.settings.freeOver);
    }
    setCart(load<CartLine[]>("zx-cart", []));
    setWish(load<string[]>("zx-wish", []));
    setOrders(load<Order[]>("zx-orders", []));
    try { setDark(localStorage.getItem("zx-theme") ? localStorage.getItem("zx-theme") === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches); } catch { /* noop */ }
    try { const sp = localStorage.getItem("zx-pal"); if (sp !== null && PALETTES[+sp]) setPaletteIdx(+sp); } catch { /* noop */ }
    const pr = load<{ i: number } | null>("zx-spin", null);
    if (pr && SPIN_PRIZES[pr.i]) { setSpinPrizeIdx(pr.i); applySpinValues(pr.i); }
    if (new URLSearchParams(location.search).get("store-admin") === "1") setAdminVisible(true);
    loaded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (loaded.current) save("zx-cart", cart); }, [cart]);
  useEffect(() => { if (loaded.current) save("zx-wish", wish); }, [wish]);
  useEffect(() => { if (loaded.current) save("zx-orders", orders); }, [orders]);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    try { localStorage.setItem("zx-theme", dark ? "dark" : "light"); } catch { /* noop */ }
  }, [dark]);

  useEffect(() => {
    const p = PALETTES[paletteIdx] ?? PALETTES[0];
    PALETTE_VARS.forEach((k, n) => document.documentElement.style.setProperty(k, p[1][n]));
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.content = p[1][0];
    try { localStorage.setItem("zx-pal", String(paletteIdx)); } catch { /* noop */ }
  }, [paletteIdx]);

  /* Escape closes whatever overlay is open (matches original page) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDrawerOpen(false); setQuick(null); setSpinOpen(false);
      setCompareOpen(false); setAiOpen(false); setAdminOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const addLine = useCallback((line: CartLine) => {
    setCart(prev => {
      const ex = prev.find(l => l.n === line.n && l.s === line.s && l.c === line.c);
      if (ex) return prev.map(l => (l === ex ? { ...l, q: l.q + line.q } : l));
      return [...prev, { ...line }];
    });
  }, []);

  const changeQty = useCallback((index: number, delta: number) => {
    setCart(prev => {
      const next = prev.map((l, k) => (k === index ? { ...l, q: l.q + delta } : l));
      return next.filter(l => l.q >= 1);
    });
  }, []);

  const toggleWish = useCallback((name: string) => {
    setWish(prev => {
      const on = prev.includes(name);
      showToast(on ? "Removed from wishlist" : "Saved to wishlist");
      return on ? prev.filter(w => w !== name) : [...prev, name];
    });
  }, [showToast]);

  const toggleCompare = useCallback((name: string, checked: boolean) => {
    setCompare(prev => {
      if (checked) {
        if (prev.length >= 3) { showToast("You can compare up to 3 products"); return prev; }
        return [...prev, name];
      }
      return prev.filter(c => c !== name);
    });
  }, [showToast]);

  const resetFilters = useCallback(() => { setQuery(""); setSort("def"); setCur("all"); }, []);

  const applySpinPrize = useCallback((i: number) => {
    setSpinPrizeIdx(i);
    save("zx-spin", { i });
    applySpinValues(i);
  }, [applySpinValues]);

  const share = useCallback(async (title: string, text: string) => {
    const url = location.href.split("#")[0];
    if (navigator.share) {
      try { await navigator.share({ title, text, url }); return; }
      catch (e) {
        if (e && (e as Error).name === "AbortError") return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(text + " " + url)}`, "_blank");
  }, []);

  /* ---- dashboard persistence (products/settings share the zx-store key) ---- */
  const persistStore = useCallback((nextProducts: Product[], nextSettings: ShopSettings): boolean => {
    try {
      localStorage.setItem("zx-store", JSON.stringify({ products: nextProducts, settings: nextSettings }));
      return true;
    } catch { return false; }
  }, []);

  const saveProducts = useCallback((list: Product[]): boolean => {
    setProducts(list);
    return persistStore(list, { cfg, fee, freeOver });
  }, [cfg, fee, freeOver, persistStore]);

  const saveSettings = useCallback((s: ShopSettings): boolean => {
    const nextCfg = s.cfg ? { ...cfg, ...s.cfg } : cfg;
    const nextFee = s.fee !== undefined ? +s.fee : fee;
    const nextFree = s.freeOver !== undefined ? +s.freeOver : freeOver;
    setCfg(nextCfg); setFee(nextFee); setFreeOver(nextFree);
    return persistStore(products, { cfg: nextCfg, fee: nextFee, freeOver: nextFree });
  }, [cfg, fee, freeOver, products, persistStore]);

  /** Adjust stock by ordered quantities (deltaPerQty: -1 depletes, +1 restocks). Pure. */
  const withStockDelta = (base: Product[], lines: CartLine[], deltaPerQty: number): Product[] => {
    const byName = new Map<string, number>();
    lines.forEach(l => byName.set(l.n, (byName.get(l.n) || 0) + l.q));
    return base.map(p => {
      const q = byName.get(p.n);
      if (!q || p.st === undefined) return p;
      return { ...p, st: Math.max(0, p.st + deltaPerQty * q) };
    });
  };

  const recordOrder = useCallback((input: Omit<Order, "id" | "date" | "status">): Order => {
    const order: Order = {
      ...input,
      id: `ZX-${Date.now().toString(36).toUpperCase().slice(-6)}`,
      date: new Date().toISOString(),
      status: "pending",
    };
    setOrders(prev => [order, ...prev]);
    const next = withStockDelta(products, order.lines, -1);
    if (next.some((p, i) => p !== products[i])) {
      setProducts(next);
      persistStore(next, { cfg, fee, freeOver });
    }
    return order;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, cfg, fee, freeOver, persistStore]);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    const ord = orders.find(o => o.id === id);
    if (!ord || ord.status === status) return;
    setOrders(prev => prev.map(o => (o.id === id ? { ...o, status } : o)));
    const wasCancelled = ord.status === "cancelled";
    const nowCancelled = status === "cancelled";
    if (wasCancelled !== nowCancelled) {
      const next = withStockDelta(products, ord.lines, nowCancelled ? 1 : -1);
      setProducts(next);
      persistStore(next, { cfg, fee, freeOver });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, products, cfg, fee, freeOver, persistStore]);

  const deleteOrder = useCallback((id: string) => {
    setOrders(prev => prev.filter(o => o.id !== id));
  }, []);

  const value = useMemo<StoreCtx>(() => ({
    products, saveProducts, saveSettings, orders, recordOrder, updateOrderStatus, deleteOrder,
    cfg, fee, freeOver,
    waLink: (text: string) => `https://wa.me/${cfg.phone}?text=${encodeURIComponent(text)}`,
    share,
    cart,
    cartCount: cart.reduce((a, l) => a + l.q, 0),
    addLine, changeQty, disc, setDisc, freeDelivery,
    wish, toggleWish, compare, toggleCompare,
    cur, setCur, query, setQuery, sort, setSort, resetFilters,
    drawerOpen, setDrawerOpen,
    quick, setQuick,
    compareOpen, setCompareOpen,
    spinOpen, setSpinOpen,
    spinPrizeIdx, applySpinPrize,
    aiOpen, setAiOpen,
    adminOpen, setAdminOpen, adminVisible,
    dark, toggleDark: () => setDark(d => !d),
    paletteIdx, setPalette: setPaletteIdx,
    showToast,
  }), [
    products, saveProducts, saveSettings, orders, recordOrder, updateOrderStatus, deleteOrder,
    cfg, fee, freeOver, share, cart, addLine, changeQty, disc, freeDelivery,
    wish, toggleWish, compare, toggleCompare, cur, query, sort, resetFilters,
    drawerOpen, quick, compareOpen, spinOpen, spinPrizeIdx, applySpinPrize,
    aiOpen, adminOpen, adminVisible, dark, paletteIdx, showToast,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
