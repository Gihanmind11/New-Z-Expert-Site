"use client";

import { useEffect, useRef, useState } from "react";
import { LIVE_FEED } from "@/lib/data";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useStore } from "./StoreProvider";

export default function Floating() {
  const {
    cart, cartCount, disc, freeDelivery, fee, freeOver,
    setDrawerOpen, cfg,
  } = useStore();
  const [showUp, setShowUp] = useState(false);
  const [liveIdx, setLiveIdx] = useState(0);
  const [liveShow, setLiveShow] = useState(false);
  const closedRef = useRef(false);

  useEffect(() => {
    const onScroll = () => setShowUp(window.scrollY >= 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let hideTimer: ReturnType<typeof setTimeout>;
    const cycle = () => {
      if (closedRef.current || document.hidden) return;
      setLiveIdx(i => (i + 1) % LIVE_FEED.length);
      setLiveShow(true);
      hideTimer = setTimeout(() => setLiveShow(false), 4200);
    };
    const first = setTimeout(cycle, 5000);
    const iv = setInterval(cycle, 14000);
    return () => { clearTimeout(first); clearTimeout(hideTimer); clearInterval(iv); };
  }, []);

  const subtotal = cart.reduce((a, l) => a + l.p * l.q, 0);
  const discount = disc ? Math.round(subtotal * disc) : 0;
  const delivery = !cartCount || freeDelivery || subtotal - discount >= freeOver ? 0 : fee;
  const total = subtotal - discount + delivery;
  const feed = LIVE_FEED[liveIdx % LIVE_FEED.length];

  return (
    <>
      <Button
        className="cbar" id="cbar" type="button" hidden={!cartCount}
        onClick={() => setDrawerOpen(true)}
      >
        <span id="cbn">{cartCount} {cartCount === 1 ? "item" : "items"}</span>
        <b id="cbt">{money(total)}</b>
        <span>View cart</span>
      </Button>
      <Button asChild size="icon" className="up" hidden={!showUp}>
        <a id="up" href="#top" aria-label="Back to top">↑</a>
      </Button>
      <div className={"live-pop" + (liveShow ? " show" : "")} id="live-pop" role="status" aria-live="polite">
        <span className="dot" />
        <div id="live-txt"><b>{feed[0]}</b> just {feed[1]}</div>
        <Button
          type="button" id="live-x" variant="ghost" size="icon" aria-label="Dismiss"
          onClick={() => { closedRef.current = true; setLiveShow(false); }}
        >
          &times;
        </Button>
      </div>
      <Button asChild className="wa">
        <a href={`https://wa.me/${cfg.phone}`} target="_blank" rel="noopener">
          Chat on WhatsApp
        </a>
      </Button>
    </>
  );
}
