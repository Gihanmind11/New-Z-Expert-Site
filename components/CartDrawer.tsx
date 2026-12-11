"use client";

import { useEffect, useState } from "react";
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
    cfg, drawerOpen, setDrawerOpen, showToast, waLink,
  } = useStore();
  const [promo, setPromo] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [addr, setAddr] = useState("");
  const [pay, setPay] = useState("Cash on delivery");
  const [err, setErr] = useState("");
  const [selectionName, setSelectionName] = useState("");
  const [showReview, setShowReview] = useState(false);
  const [savedSelections, setSavedSelections] = useState<Array<{name: string; items: number; total: number; date: string}>>([]);

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem("zx-cust") || "null");
      if (u) { setName(u.n || ""); setPhone(u.p || ""); setAddr(u.a || ""); }
      
      const saved = JSON.parse(localStorage.getItem("zx-selections") || "[]");
      setSavedSelections(saved);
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

  const saveSelection = () => {
    if (!cartCount) {
      showToast("Add items to save selection");
      return;
    }
    
    const name = selectionName.trim() || `Selection ${new Date().toLocaleDateString()}`;
    const selection = {
      name,
      items: cartCount,
      total,
      date: new Date().toISOString(),
      cart: JSON.parse(JSON.stringify(cart)),
      discount: disc,
    };
    
    try {
      const saved = JSON.parse(localStorage.getItem("zx-selections") || "[]");
      saved.unshift(selection);
      localStorage.setItem("zx-selections", JSON.stringify(saved.slice(0, 10))); // Keep last 10
      setSavedSelections(saved.slice(0, 10));
      showToast(`Selection "${name}" saved`);
      setSelectionName("");
    } catch {
      showToast("Could not save selection");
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
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="drawer" aria-describedby={undefined}>
        <div className="dh">
          <SheetTitle className="dh-title">
            Your Selection {cartCount > 0 && <span className="selection-counter">({cartCount} {cartCount === 1 ? 'item' : 'items'})</span>}
          </SheetTitle>
          <Button id="close" type="button" variant="ghost" size="icon" aria-label="Close cart" onClick={() => setDrawerOpen(false)}>&times;</Button>
        </div>
        
        {/* Selection Actions */}
        {cartCount > 0 && (
          <div className="selection-actions">
            <Button 
              type="button" 
              variant="outline" 
              size="sm"
              className="btn-review"
              onClick={() => setShowReview(!showReview)}
            >
              {showReview ? 'Hide' : 'Review'} Selection
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              size="sm"
              onClick={saveSelection}
            >
              Save Selection
            </Button>
          </div>
        )}

        {/* Save Selection Input */}
        {cartCount > 0 && (
          <div className="save-selection-form">
            <Input 
              placeholder="Name this selection (optional)" 
              value={selectionName}
              onChange={e => setSelectionName(e.target.value)}
              className="selection-name-input"
            />
          </div>
        )}

        {/* Review Selection Summary */}
        {showReview && cartCount > 0 && (
          <div className="selection-review">
            <h4>Selection Summary</h4>
            <div className="review-stats">
              <div><strong>Total Items:</strong> {cartCount}</div>
              <div><strong>Unique Products:</strong> {cart.length}</div>
              <div><strong>Subtotal:</strong> {money(subtotal)}</div>
              {discount > 0 && <div><strong>Discount:</strong> −{money(discount)}</div>}
              <div><strong>Estimated Total:</strong> {money(total)}</div>
            </div>
          </div>
        )}

        <div id="lines">
          {cart.length ? cart.map((l, k) => (
            <div className="ln" key={k}>
              <div>
                <b>{l.n}</b>
                <small>Size {l.s}, {l.c}</small>
                <div className="item-price">
                  {money(l.p)} × {l.q} = <strong>{money(l.p * l.q)}</strong>
                </div>
                <Button className="rm" type="button" variant="ghost" size="sm" onClick={() => changeQty(k, -999)}>Remove</Button>
              </div>
              <div className="qty">
                <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Decrease quantity" onClick={() => changeQty(k, -1)}>−</Button>
                <span>{l.q}</span>
                <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Increase quantity" onClick={() => changeQty(k, 1)}>+</Button>
              </div>
            </div>
          )) : (
            <div className="empty-cart">
              <p>Your selection is empty</p>
              <small>Start building your selection by adding products from the shop</small>
            </div>
          )}
        </div>

        {/* Saved Selections */}
        {savedSelections.length > 0 && (
          <details className="saved-selections">
            <summary>Saved Selections ({savedSelections.length})</summary>
            <div className="saved-list">
              {savedSelections.map((sel, i) => (
                <div key={i} className="saved-item">
                  <div>
                    <strong>{sel.name}</strong>
                    <small>{sel.items} items • {money(sel.total)}</small>
                  </div>
                  <small className="saved-date">{new Date(sel.date).toLocaleDateString()}</small>
                </div>
              ))}
            </div>
          </details>
        )}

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
