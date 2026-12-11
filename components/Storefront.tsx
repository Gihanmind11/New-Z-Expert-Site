"use client";

import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import Header from "./Header";
import Hero from "./Hero";
import Reveal from "./Reveal";
import CartDrawer from "./CartDrawer";
import Floating from "./Floating";
import { DtfSection, TrackSection } from "./DtfTrack";
import dynamic from "next/dynamic";

// Lazy load heavy modals - they only load when user interacts
const AdminModal = dynamic(() => import("./AdminModal"), { ssr: false });
const AiStylistModal = dynamic(() => import("./Modals").then(mod => ({ default: mod.AiStylistModal })), { ssr: false });
const CompareModal = dynamic(() => import("./Modals").then(mod => ({ default: mod.CompareModal })), { ssr: false });
const QuickView = dynamic(() => import("./Modals").then(mod => ({ default: mod.QuickView })), { ssr: false });
const SpinModal = dynamic(() => import("./Modals").then(mod => ({ default: mod.SpinModal })), { ssr: false });

// Lazy load below-fold sections for faster initial paint
const Collections = dynamic(() => import("./Sections").then(mod => ({ default: mod.Collections })), { ssr: false });
const Shop = dynamic(() => import("./Shop"), { ssr: false });
const Bundles = dynamic(() => import("./Sections").then(mod => ({ default: mod.Bundles })), { ssr: false });
const WhyAbout = dynamic(() => import("./Sections").then(mod => ({ default: mod.WhyAbout })), { ssr: false });
const Wholesale = dynamic(() => import("./Sections").then(mod => ({ default: mod.Wholesale })), { ssr: false });
const Reviews = dynamic(() => import("./Sections").then(mod => ({ default: mod.Reviews })), { ssr: false });
const Faq = dynamic(() => import("./Sections").then(mod => ({ default: mod.Faq })), { ssr: false });
const Contact = dynamic(() => import("./Sections").then(mod => ({ default: mod.Contact })), { ssr: false });
const Footer = dynamic(() => import("./Sections").then(mod => ({ default: mod.Footer })), { ssr: false });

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
