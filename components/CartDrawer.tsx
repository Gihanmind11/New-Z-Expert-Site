"use client";

import { useEffect, useRef, useState } from "react";
import { burst, money } from "@/lib/utils";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "./StoreProvider";

export default function CartDrawer() {
  const {
    cart, cartCount, changeQty, disc, setDisc, freeDelivery, fee, freeOver,
    cfg, drawerOpen, setDrawerOpen, showToast, waLink, recordOrder,
  } = useStore();
  const [promo, setPromo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState("");
  const [pay, setPay] = useState("Cash on delivery");
  const [err, setErr] = useState("");
  /** Guards against recording the same WhatsApp send twice (double stock decrement). */
  const sentSig = useRef("");

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("zx-cust") || "null");
      if (u) { setName(u.n || ""); setPhone(u.p || ""); setAddr(u.a || ""); }
    } catch { /* noop */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.body.classList.toggle("hascart", cartCount > 0);
    return () => document.body.classList.remove("hascart");
  }, [cartCount]);

  const subtotal = cart.reduce((a, l) => a + l.p * l.q, 0);
  const discount = disc ? Math.round(subtotal * disc) : 0;
  const delivery = !cartCount || freeDelivery || subtotal - discount >= freeOver ? 0 : fee;
  const total = subtotal - discount + delivery;

  const applyPromo = () => {
    const v = promo.trim().toUpperCase();
    if (v && v === cfg.promo) {
      setDisc(Math.max(disc, cfg.promoPct));
      showToast("Promo code applied");
    } else {
      showToast("Promo code not valid");
    }
  };

  const send = () => {
    const p = phone.replace(/[\s-]/g, "");
    if (name.trim().length < 2 || !/^(\+94|0)?7\d{8}$/.test(p) || addr.trim().length < 6) {
      setErr("Please enter your name, a valid Sri Lankan mobile number and your delivery address.");
      return;
    }
    setErr("");
    try { localStorage.setItem("zx-cust", JSON.stringify({ n: name.trim(), p, a: addr.trim() })); } catch { /* noop */ }
    const sig = JSON.stringify({ cart, total, p, pay });
    if (sentSig.current !== sig) {
      sentSig.current = sig;
      recordOrder({
        customer: { name: name.trim(), phone: p, address: addr.trim() },
        lines: cart.map(l => ({ ...l })), subtotal, discount, delivery, total, payment: pay,
      });
    }
    const lines = cart.map(l => `${l.q} x ${l.n} (Size ${l.s}, ${l.c}) - ${money(l.p * l.q)}`).join("\n");
    const msg =
      `Hi Z-Expert, I would like to place an order.\n\n${lines}\n\nSubtotal: ${money(subtotal)}\n` +
      (discount ? `Discount: −${money(discount)}\n` : "") +
      `Delivery: ${delivery ? money(delivery) : "Free"}\nTotal: ${money(total)}\nPayment: ${pay}\n\n` +
      `Name: ${name.trim()}\nPhone: ${p}\nAddress: ${addr.trim()}`;
    window.open(waLink(msg), "_blank");
    burst(window.innerWidth / 2, window.innerHeight / 3, 70);
  };

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="drawer" aria-describedby={undefined}>
        <div className="dh">
          <SheetTitle className="dh-title">Your cart</SheetTitle>
          <Button id="close" type="button" variant="ghost" size="icon" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>&times;</Button>
        </div>
        <div id="lines">
          {cart.length ? cart.map((l, k) => (
            <div className="ln" key={k}>
              <div>
                <b>{l.n}</b>
                <small>Size {l.s}, {l.c}</small>
                <div>{money(l.p)}</div>
                <Button className="rm" type="button" variant="ghost" size="sm" onClick={() => changeQty(k, -999)}>Remove</Button>
              </div>
              <div className="qty">
                <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Decrease quantity" onClick={() => changeQty(k, -1)}>−</Button>
                <span>{l.q}</span>
                <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Increase quantity" onClick={() => changeQty(k, 1)}>+</Button>
              </div>
            </div>
          )) : (
            <p style={{ color: "var(--mute)" }}>Your cart is empty. Add something you like.</p>
          )}
        </div>
        <div className="fd">
          <span id="fdt">
            {!cartCount
              ? "Free delivery on orders over " + money(freeOver)
              : subtotal >= freeOver
                ? "You have free delivery!"
                : "Add " + money(freeOver - subtotal) + " more for free delivery"}
          </span>
          <div className="fb"><i id="fdi" style={{ width: Math.min(100, subtotal / freeOver * 100) + "%" }} /></div>
        </div>
        <div className="promo">
          <Label htmlFor="pc" className="sr-only">Promo code</Label>
          <Input id="pc" placeholder="Promo code" value={promo} onChange={e => setPromo(e.target.value)} />
          <Button type="button" variant="outline" className="chip" id="pa" onClick={applyPromo}>Apply</Button>
        </div>
        <Separator />
        <div className="sum">
          <div><span>Subtotal</span><span id="sub">{money(subtotal)}</span></div>
          <div id="dr" hidden={!discount}><span>Discount</span><span id="dis">−{money(discount)}</span></div>
          <div><span>Delivery</span><span id="dlv">{delivery ? money(delivery) : "Free"}</span></div>
        </div>
        <div className="tl"><span>Total</span><span id="tot">{money(total)}</span></div>
        <div className="co">
          <Label htmlFor="cn" className="sr-only">Full name</Label>
          <Input id="cn" placeholder="Full name" autoComplete="name" value={name} onChange={e => setName(e.target.value)} />
          <Label htmlFor="cp" className="sr-only">Mobile number</Label>
          <Input id="cp" type="tel" inputMode="tel" placeholder="Mobile, e.g. 0771234567" autoComplete="tel" value={phone} onChange={e => setPhone(e.target.value)} />
          <Label htmlFor="ca" className="sr-only">Delivery address</Label>
          <Textarea id="ca" rows={2} placeholder="Delivery address and town" autoComplete="street-address" value={addr} onChange={e => setAddr(e.target.value)} />
          <Label htmlFor="paym" className="sr-only">Payment method</Label>
          <Select value={pay} onValueChange={setPay}>
            <SelectTrigger id="paym" aria-label="Payment method">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Cash on delivery">Cash on delivery</SelectItem>
              <SelectItem value="Bank transfer">Bank transfer</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {err && (
          <Alert variant="destructive" id="cerr" className="cerr-alert">
            <AlertDescription>{err}</AlertDescription>
          </Alert>
        )}
        <p className="note">We confirm your order and delivery time on WhatsApp before dispatch.</p>
        <Button variant="default" className="btn solid" id="send" type="button" disabled={!cartCount} onClick={send}>
          Send order on WhatsApp
        </Button>
      </SheetContent>
    </Sheet>
  );
}
