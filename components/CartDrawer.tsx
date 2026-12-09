"use client";

import { useEffect, useState } from "react";
import { burst, money } from "@/lib/utils";
import { useStore } from "./StoreProvider";

export default function CartDrawer() {
  const {
    cart, cartCount, changeQty, disc, setDisc, freeDelivery, fee, freeOver,
    cfg, drawerOpen, setDrawerOpen, showToast, waLink,
  } = useStore();
  const [promo, setPromo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState("");
  const [pay, setPay] = useState("Cash on delivery");
  const [err, setErr] = useState("");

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
    <>
      <div className="scrim" id="scrim" hidden={!drawerOpen} onClick={() => setDrawerOpen(false)} />
      <aside className="drawer" id="drawer" aria-label="Shopping cart" hidden={!drawerOpen}>
        <div className="dh">
          <h3>Your cart</h3>
          <button id="close" type="button" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>&times;</button>
        </div>
        <div id="lines">
          {cart.length ? cart.map((l, k) => (
            <div className="ln" key={k}>
              <div>
                <b>{l.n}</b>
                <small>Size {l.s}, {l.c}</small>
                <div>{money(l.p)}</div>
                <button className="rm" type="button" onClick={() => changeQty(k, -999)}>Remove</button>
              </div>
              <div className="qty">
                <button type="button" data-k={k} data-d="-1" aria-label="Decrease quantity" onClick={() => changeQty(k, -1)}>−</button>
                <span>{l.q}</span>
                <button type="button" data-k={k} data-d="1" aria-label="Increase quantity" onClick={() => changeQty(k, 1)}>+</button>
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
          <input id="pc" placeholder="Promo code" aria-label="Promo code" value={promo} onChange={e => setPromo(e.target.value)} />
          <button type="button" className="chip" id="pa" onClick={applyPromo}>Apply</button>
        </div>
        <div className="sum">
          <div><span>Subtotal</span><span id="sub">{money(subtotal)}</span></div>
          <div id="dr" hidden={!discount}><span>Discount</span><span id="dis">−{money(discount)}</span></div>
          <div><span>Delivery</span><span id="dlv">{delivery ? money(delivery) : "Free"}</span></div>
        </div>
        <div className="tl"><span>Total</span><span id="tot">{money(total)}</span></div>
        <div className="co">
          <input id="cn" placeholder="Full name" autoComplete="name" aria-label="Full name" value={name} onChange={e => setName(e.target.value)} />
          <input id="cp" type="tel" inputMode="tel" placeholder="Mobile, e.g. 0771234567" autoComplete="tel" aria-label="Mobile number" value={phone} onChange={e => setPhone(e.target.value)} />
          <textarea id="ca" rows={2} placeholder="Delivery address and town" autoComplete="street-address" aria-label="Delivery address" value={addr} onChange={e => setAddr(e.target.value)} />
          <select id="paym" aria-label="Payment method" value={pay} onChange={e => setPay(e.target.value)}>
            <option>Cash on delivery</option>
            <option>Bank transfer</option>
          </select>
        </div>
        <div id="cerr" role="alert">{err}</div>
        <p className="note">We confirm your order and delivery time on WhatsApp before dispatch.</p>
        <button className="btn solid" id="send" type="button" disabled={!cartCount} onClick={send}>
          Send order on WhatsApp
        </button>
      </aside>
    </>
  );
}
