"use client";

import { useEffect, useState } from "react";
import AdminModal from "./AdminModal";
import CartDrawer from "./CartDrawer";
import { DtfSection, TrackSection } from "./DtfTrack";
import Floating from "./Floating";
import Header from "./Header";
import Hero from "./Hero";
import { AiStylistModal, CompareModal, QuickView, SpinModal } from "./Modals";
import Shop from "./Shop";
import {
  Bundles, Collections, Contact, Faq, Footer, Reviews, Wholesale, WhyAbout,
} from "./Sections";
import { useStore } from "./StoreProvider";

export default function Storefront() {
  const { cfg } = useStore();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? (window.scrollY / max) * 100 : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <a className="skip" href="#top">Skip to content</a>
      <div id="prog" style={{ width: progress + "%" }} />
      <div className="bar">
        Shop clothing for men, women and kids. Contact us on WhatsApp to confirm delivery and payment options.
        {" "}WhatsApp: <a href={`https://wa.me/${cfg.phone}`} target="_blank" rel="noopener">+{cfg.phone}</a>
      </div>
      <Header />
      <main id="top">
        <Hero />
        <Collections />
        <Shop />
        <Bundles />
        <DtfSection />
        <WhyAbout />
        <Wholesale />
        <Reviews />
        <TrackSection />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <CartDrawer />
      <SpinModal />
      <CompareModal />
      <AiStylistModal />
      <AdminModal />
      <QuickView />
      <Floating />
    </>
  );
}
