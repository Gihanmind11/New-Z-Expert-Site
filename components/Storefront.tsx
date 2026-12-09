"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import AdminModal from "./AdminModal";
import Reveal from "./Reveal";
import CartDrawer from "./CartDrawer";
import { DtfSection, TrackSection } from "./DtfTrack";
import Floating from "./Floating";
import Header from "./Header";
import Hero from "./Hero";
import { AiStylistModal, CompareModal, QuickView, SpinModal } from "./Modals";
import Shop from "./Shop";
import SizeGuide from "./SizeGuide";
import {
  Bundles, Collections, Contact, Faq, Footer, Reviews, Wholesale, WhyAbout,
} from "./Sections";

export default function Storefront() {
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
      </div>
      <Header />
      <main id="top">
        <Hero />
        <Reveal><Collections /></Reveal>
        <Reveal><Shop /></Reveal>
        <Reveal><Bundles /></Reveal>
        <Reveal><DtfSection /></Reveal>
        <Reveal><WhyAbout /></Reveal>
        <Reveal><Wholesale /></Reveal>
        <Reveal><Reviews /></Reveal>
        <Reveal><SizeGuide /></Reveal>
        <Reveal><TrackSection /></Reveal>
        <Reveal><Faq /></Reveal>
        <Reveal><Contact /></Reveal>
      </main>
      <Footer />
      <CartDrawer />
      <SpinModal />
      <CompareModal />
      <AiStylistModal />
      <AdminModal />
      <QuickView />
      <Floating />
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "var(--navy)",
            color: "#fff",
            border: "1px solid var(--edge)",
            borderRadius: "999px",
            fontSize: "14px",
          },
        }}
      />
    </>
  );
}
