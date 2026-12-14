import type { Metadata } from "next";
import Storefront from "@/components/Storefront";
import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import LiveChat from "@/components/LiveChat";
import RecentlyViewed from "@/components/RecentlyViewed";

export const metadata: Metadata = {
  title: "Curated Outfit Bundles | Z-Expert Clothing",
  description: "Save more with our curated outfit bundles. Complete everyday looks packaged together for maximum value.",
  openGraph: {
    title: "Curated Outfit Bundles | Z-Expert Clothing",
    description: "Save more with our curated outfit bundles. Complete everyday looks packaged together for maximum value.",
    type: "website",
    url: "https://zexpert.com/bundles",
  },
  keywords: ["outfit bundles", "discount sets", "complete looks", "value packs"],
};

export default function BundlesPage() {
  return (
    <StoreProvider>
      <PageTransition>
        <Storefront />
        <RecentlyViewed />
        <LiveChat />
        <CursorFollower />
      </PageTransition>
    </StoreProvider>
  );
}
