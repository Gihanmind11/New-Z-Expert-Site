"use client";

import { useEffect, useState } from "react";
import { ProductIcon } from "@/lib/icons";
import type { Product } from "@/lib/types";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  const { adminOpen, setAdminOpen, products, cfg, fee, freeOver, saveProducts, saveSettings } = useStore();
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

  const set = (k: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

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
    const ok = saveProducts(list) && saveSettings(settings);
    if (ok) {
      setDirty(false);
      setStatus("Published — the storefront updates immediately.");
    } else {
      setStatus("Could not save fully. Browser storage may be full — try smaller product photos or remove some items.");
    }
  };

  const previewImg = editIdx >= 0 ? (curImg || list[editIdx]?.img || "") : curImg;

  return (
    <Dialog open={adminOpen} onOpenChange={setAdminOpen}>
      <DialogContent className="modal adm" aria-describedby={undefined}>
        <Button className="x" data-x type="button" variant="ghost" size="icon" aria-label="Close" onClick={() => setAdminOpen(false)}>&times;</Button>
        <DialogTitle className="dlg-title">Admin: products</DialogTitle>
        <p className="lead" style={{ margin: "4px 0 0" }}>
          Add or edit sample products. Changes are saved only in this browser and are not shared with customers or other devices. Connect a secure backend before launch.
        </p>
        <div className="pa" style={{ margin: "16px 0" }}>
          <a 
            href="/dashboard" 
            style={{ 
              display: "inline-flex", 
              alignItems: "center", 
              gap: "8px", 
              padding: "10px 16px", 
              background: "var(--accent)", 
              color: "#fff", 
              textDecoration: "none", 
              borderRadius: "8px", 
              fontWeight: "600",
              fontSize: "14px"
            }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            View Dashboard
          </a>
          <span style={{ color: "var(--mute)", fontSize: "12px" }}>Open full admin dashboard</span>
        </div>
        <form id="pf" onSubmit={submit}>
          <Label htmlFor="fn" className="sr-only">Product name</Label>
          <Input id="fn" className="w" placeholder="Product name" required value={form.n} onChange={set("n")} />
          <Label htmlFor="fc" className="sr-only">Category</Label>
          <Select value={form.cat} onValueChange={v => setForm(f => ({ ...f, cat: v }))}>
            <SelectTrigger id="fc" className="adm-select" aria-label="Category"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="men">Men</SelectItem>
              <SelectItem value="women">Women</SelectItem>
              <SelectItem value="kids">Kids</SelectItem>
            </SelectContent>
          </Select>
          <Label htmlFor="fp" className="sr-only">Price in LKR</Label>
          <Input id="fp" type="number" min="1" placeholder="Price (LKR)" required value={form.p} onChange={set("p")} />
          <Label htmlFor="fo" className="sr-only">Old price</Label>
          <Input id="fo" type="number" min="1" placeholder="Old price (optional)" value={form.o} onChange={set("o")} />
          <Label htmlFor="fs" className="sr-only">Stock</Label>
          <Input id="fs" type="number" min="0" placeholder="Stock (0 = sold out)" value={form.st} onChange={set("st")} />
          <Label htmlFor="fd" className="sr-only">Description</Label>
          <Input id="fd" className="w" placeholder="Fabric and fit, e.g. Cotton, regular fit" value={form.d} onChange={set("d")} />
          <Label htmlFor="fz" className="sr-only">Sizes</Label>
          <Input id="fz" className="w" placeholder="Sizes, comma separated (e.g. S, M, L, XL)" value={form.sz} onChange={set("sz")} />
          <Label htmlFor="fcl" className="sr-only">Colours</Label>
          <Input id="fcl" className="w" placeholder="Colours, comma separated (e.g. Navy, White, Black)" value={form.cl} onChange={set("cl")} />
          <label className="w" htmlFor="fw">
            <Checkbox id="fw" className="adm-check" checked={form.nw} onCheckedChange={v => setForm(f => ({ ...f, nw: v === true }))} /> Show New badge
          </label>
          <div className="w">
            <Label htmlFor="fi" className="sr-only">Product photo</Label>
            <Input id="fi" type="file" accept="image/*" onChange={e => onFile(e.target.files?.[0])} />
            {previewImg ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img id="fv" src={previewImg} alt="Photo preview" />
            ) : (
              <img id="fv" alt="Photo preview" hidden />
            )}
          </div>
          <div className="w pa" style={{ margin: 0 }}>
            <Button variant="default" className="btn solid" id="fsave" type="submit">{editIdx >= 0 ? "Save changes" : "Add product"}</Button>
            {editIdx >= 0 && (
              <Button variant="outline" className="btn shr" id="fcan" type="button" style={{ width: "auto", margin: 0 }} onClick={resetForm}>
                Cancel edit
              </Button>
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
              <Button type="button" variant="outline" size="sm" className="rst" onClick={() => onListClick(x, k, "edit")}>Edit</Button>
              <Button type="button" variant="outline" size="sm" className="rst" onClick={() => onListClick(x, k, "delete")}>
                {armIdx === k ? "Tap again" : "Delete"}
              </Button>
            </div>
          )) : (
            <p className="lead">No products yet. Add your first product above.</p>
          )}
        </div>
        <details className="set">
          <summary>Shop settings (WhatsApp, email, promo code, delivery)</summary>
          <div className="sg">
            <Label htmlFor="sp1" className="sr-only">WhatsApp number</Label>
            <Input id="sp1" placeholder="WhatsApp number, e.g. 0775618752" value={shop.phone} onChange={e => setShop(s => ({ ...s, phone: e.target.value }))} />
            <Label htmlFor="sp2" className="sr-only">Email</Label>
            <Input id="sp2" type="email" placeholder="Email" value={shop.email} onChange={e => setShop(s => ({ ...s, email: e.target.value }))} />
            <Label htmlFor="sp3" className="sr-only">Facebook link</Label>
            <Input id="sp3" placeholder="Facebook page link" value={shop.facebook} onChange={e => setShop(s => ({ ...s, facebook: e.target.value }))} />
            <Label htmlFor="sp4" className="sr-only">Opening hours</Label>
            <Input id="sp4" placeholder="Opening hours" value={shop.hours} onChange={e => setShop(s => ({ ...s, hours: e.target.value }))} />
            <Label htmlFor="sp5" className="sr-only">Promo code</Label>
            <Input id="sp5" placeholder="Promo code" value={shop.promo} onChange={e => setShop(s => ({ ...s, promo: e.target.value }))} />
            <Label htmlFor="sp6" className="sr-only">Promo discount percent</Label>
            <Input id="sp6" type="number" min="0" max="90" placeholder="Promo discount %" value={shop.pct} onChange={e => setShop(s => ({ ...s, pct: e.target.value }))} />
            <Label htmlFor="sp7" className="sr-only">Delivery fee</Label>
            <Input id="sp7" type="number" min="0" placeholder="Delivery fee (LKR)" value={shop.fee} onChange={e => setShop(s => ({ ...s, fee: e.target.value }))} />
            <Label htmlFor="sp8" className="sr-only">Free delivery threshold</Label>
            <Input id="sp8" type="number" min="0" placeholder="Free delivery over (LKR)" value={shop.free} onChange={e => setShop(s => ({ ...s, free: e.target.value }))} />
          </div>
        </details>
        <div className="pa">
          <Button variant="default" className="btn solid" id="pub" type="button" onClick={publish}>Publish changes</Button>
          <span id="ps" aria-live="polite">
            {status || (dirty ? "Unsaved changes. Press Publish to make them live." : "")}
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
