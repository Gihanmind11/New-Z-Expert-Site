"use client";

import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import { Contact, Footer } from "@/components/Sections";
import LiveChat from "@/components/LiveChat";
import { useState } from "react";

export default function ContactPage() {
  return (
    <StoreProvider>
      <PageTransition>
        <main id="top">
          <Contact />
          <Footer />
        </main>
        <LiveChat />
        <CursorFollower />
      </PageTransition>
    </StoreProvider>
  );
}
