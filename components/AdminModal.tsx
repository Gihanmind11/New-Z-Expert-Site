"use client";

import { useEffect, useState } from "react";
import { ProductIcon } from "@/lib/icons";
import type { Product } from "@/lib/types";
import { money } from "@/lib/utils";
import { useStore } from "./StoreProvider";

interface FormState {
  n: string; cat: string; p: string; o: string; st: string;
  d: string; sz: string; cl: string; nw: boolean;
}
const EMPTY: FormState = { n: "", cat: "men", p: "", o: "", st: "", d: "", sz: "", cl: "", nw: false };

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

export default function AdminModal() {
  const { adminOpen, setAdminOpen, products, cfg, fee, freeOver } = useStore();
  const [list, setList] = useState<Product[]>(products);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editIdx, setEditIdx] = useState(-1);
  const [dirty, setDirty] = useState(false);
  const [curImg, setCurImg] = useState("");
  const [status, setStatus] = useState("");
  const [armIdx, setArmIdx] = useState(-1);
  const [shop, setShop] = useState({ phone: "", email: "", facebook: "", hours: "", promo: "", pct: "", fee: "", free: "" });

  useEffect(() => {
    if (!adminOpen) return;
    setList(products);
    setDirty(false);
    setStatus("");
    setShop({
      phone: cfg.phone.replace(/^94/, "0"), email: cfg.email, facebook: cfg.facebook,
      hours: cfg.hours, promo: cfg.promo, pct: String(Math.round(cfg.promoPct * 100)),
      fee: String(fee), free: String(freeOver),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminOpen]);

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  const resetForm = () => {
    setForm(EMPTY); setEditIdx(-1); setCurImg("");
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try { setCurImg(await shrink(f)); }
    catch { setStatus("Could not read that image. Try a JPG or PNG."); }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const o: Product = {
      n: form.n.trim(), cat: form.cat as Product["cat"], p: +form.p, d: form.d.trim() || undefined,
    };
    if (!o.n || !(o.p > 0)) return;
    const old = +form.o;
    if (old > o.p) o.o = old;
    if (form.st !== "") o.st = +form.st;
    if (form.nw) o.nw = 1;
    const sz = form.sz.split(",").map(t => t.trim()).filter(Boolean);
    if (sz.length) o.sz = sz;
    const cl = form.cl.split(",").map(t => t.trim()).filter(Boolean);
    if (cl.length) o.cl = cl;
    const prev = editIdx >= 0 ? list[editIdx] : null;
    if (prev) { o.r = prev.r; o.rv = prev.rv; o.sd = prev.sd; o.ic = prev.ic; }
    if (curImg) o.img = curImg;
    else if (prev?.img) o.img = prev.img;
    if (!o.img && !o.ic) o.ic = o.cat === "women" ? "dress" : "shirt";

    if (editIdx >= 0) setList(prevList => prevList.map((x, k) => (k === editIdx ? o : x)));
    else setList(prevList => [o, ...prevList]);
    setDirty(true);
    resetForm();
  };

  const startEdit = (x: Product, k: number) => {
    setEditIdx(k);
    setCurImg("");
    setForm({
      n: x.n, cat: x.cat, p: String(x.p), o: x.o ? String(x.o) : "",
      st: x.st === undefined ? "" : String(x.st), d: x.d || "",
      sz: (x.sz || []).join(", "), cl: (x.cl || []).join(", "), nw: !!x.nw,
    });
  };

  const onListClick = (x: Product, k: number, action: "edit" | "delete") => {
    if (action === "edit") { startEdit(x, k); return; }
    if (armIdx === k) {
      setList(prev => prev.filter((_, i) => i !== k));
      setDirty(true);
      setArmIdx(-1);
    } else {
      setArmIdx(k);
      setTimeout(() => setArmIdx(-1), 3000);
    }
  };

  const publish = () => {
    let ph = shop.phone.replace(/\D/g, "");
    if (ph.startsWith("0")) ph = "94" + ph.slice(1);
    if (ph.length < 11) { setStatus("Please check the WhatsApp number in Shop settings."); return; }
    const pct = Math.min(90, Math.max(0, +shop.pct || 0));
    const settings = {
      cfg: {
        phone: ph,
        email: shop.email.trim() || cfg.email,
        facebook: shop.facebook.trim() || cfg.facebook,
        hours: shop.hours.trim() || cfg.hours,
        promo: (shop.promo.trim() || cfg.promo).toUpperCase(),
        promoPct: pct / 100,
      },
      fee: Math.max(0, +shop.fee || 0),
      freeOver: Math.max(0, +shop.free || 0),
    };
    try {
      localStorage.setItem("zx-store", JSON.stringify({ settings, products: list }));
      setStatus("Saved in this browser. Reloading storefront...");
      setTimeout(() => location.reload(), 700);
    } catch {
      setStatus("Could not save. Try smaller product photos or remove some items.");
    }
  };

  const previewImg = editIdx >= 0 ? (curImg || list[editIdx]?.img || "") : curImg;

  return (
    <>
      <div className="scrim" id="adm-scrim" hidden={!adminOpen} onClick={() => setAdminOpen(false)} />
      <div className="modal adm" id="adm" role="dialog" aria-modal="true" aria-label="Admin products" hidden={!adminOpen}>
        <button className="x" data-x type="button" aria-label="Close" onClick={() => setAdminOpen(false)}>&times;</button>
        <h3>Admin: products</h3>
        <p className="lead" style={{ margin: "4px 0 0" }}>
          Add or edit sample products. Changes are saved only in this browser and are not shared with customers or other devices. Connect a secure backend before launch.
        </p>
        <form id="pf" onSubmit={submit}>
          <input id="fn" className="w" placeholder="Product name" required aria-label="Product name" value={form.n} onChange={set("n")} />
          <select id="fc" aria-label="Category" value={form.cat} onChange={set("cat")}>
            <option value="men">Men</option>
            <option value="women">Women</option>
            <option value="kids">Kids</option>
          </select>
          <input id="fp" type="number" min="1" placeholder="Price (LKR)" required aria-label="Price in LKR" value={form.p} onChange={set("p")} />
          <input id="fo" type="number" min="1" placeholder="Old price (optional)" aria-label="Old price" value={form.o} onChange={set("o")} />
          <input id="fs" type="number" min="0" placeholder="Stock (0 = sold out)" aria-label="Stock" value={form.st} onChange={set("st")} />
          <input id="fd" className="w" placeholder="Fabric and fit, e.g. Cotton, regular fit" aria-label="Description" value={form.d} onChange={set("d")} />
          <input id="fz" className="w" placeholder="Sizes, comma separated (e.g. S, M, L, XL)" aria-label="Sizes" value={form.sz} onChange={set("sz")} />
          <input id="fcl" className="w" placeholder="Colours, comma separated (e.g. Navy, White, Black)" aria-label="Colours" value={form.cl} onChange={set("cl")} />
          <label className="w">
            <input id="fw" type="checkbox" checked={form.nw} onChange={set("nw")} /> Show New badge
          </label>
          <div className="w">
            <input id="fi" type="file" accept="image/*" aria-label="Product photo" onChange={e => onFile(e.target.files?.[0])} />
            {previewImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img id="fv" src={previewImg} alt="Photo preview" />
            ) : (
              <img id="fv" alt="Photo preview" hidden />
            )}
          </div>
          <div className="w pa" style={{ margin: 0 }}>
            <button className="btn solid" id="fsave" type="submit">{editIdx >= 0 ? "Save changes" : "Add product"}</button>
            {editIdx >= 0 && (
              <button className="btn shr" id="fcan" type="button" style={{ width: "auto", margin: 0 }} onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>
        </form>
        <div id="pl">
          {list.length ? list.map((x, k) => (
            <div className="pr" key={k}>
              <div className="pt">
                {x.img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={x.img} alt="" />
                ) : (
                  <ProductIcon icon={x.ic} />
                )}
              </div>
              <div className="pn">
                <b>{x.n}</b>
                <small>{x.cat}, {money(+x.p)}{x.st === undefined ? "" : ", " + x.st + " in stock"}</small>
              </div>
              <button type="button" className="rst" onClick={() => onListClick(x, k, "edit")}>Edit</button>
              <button type="button" className="rst" onClick={() => onListClick(x, k, "delete")}>
                {armIdx === k ? "Tap again" : "Delete"}
              </button>
            </div>
          )) : (
            <p className="lead">No products yet. Add your first product above.</p>
          )}
        </div>
        <details className="set">
          <summary>Shop settings (WhatsApp, email, promo code, delivery)</summary>
          <div className="sg">
            <input id="sp1" placeholder="WhatsApp number, e.g. 0775618752" aria-label="WhatsApp number" value={shop.phone} onChange={e => setShop(s => ({ ...s, phone: e.target.value }))} />
            <input id="sp2" type="email" placeholder="Email" aria-label="Email" value={shop.email} onChange={e => setShop(s => ({ ...s, email: e.target.value }))} />
            <input id="sp3" placeholder="Facebook page link" aria-label="Facebook link" value={shop.facebook} onChange={e => setShop(s => ({ ...s, facebook: e.target.value }))} />
            <input id="sp4" placeholder="Opening hours" aria-label="Opening hours" value={shop.hours} onChange={e => setShop(s => ({ ...s, hours: e.target.value }))} />
            <input id="sp5" placeholder="Promo code" aria-label="Promo code" value={shop.promo} onChange={e => setShop(s => ({ ...s, promo: e.target.value }))} />
            <input id="sp6" type="number" min="0" max="90" placeholder="Promo discount %" aria-label="Promo discount percent" value={shop.pct} onChange={e => setShop(s => ({ ...s, pct: e.target.value }))} />
            <input id="sp7" type="number" min="0" placeholder="Delivery fee (LKR)" aria-label="Delivery fee" value={shop.fee} onChange={e => setShop(s => ({ ...s, fee: e.target.value }))} />
            <input id="sp8" type="number" min="0" max="90" placeholder="Free delivery over (LKR)" aria-label="Free delivery threshold" value={shop.free} onChange={e => setShop(s => ({ ...s, free: e.target.value }))} />
          </div>
        </details>
        <div className="pa">
          <button className="btn solid" id="pub" type="button" onClick={publish}>Publish changes</button>
          <span id="ps" aria-live="polite">
            {status || (dirty ? "Unsaved changes. Press Publish to make them live." : "")}
          </span>
        </div>
      </div>
    </>
  );
}
