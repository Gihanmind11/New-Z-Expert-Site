import type { Metadata } from "next";
import Storefront from "@/components/Storefront";
import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import LiveChat from "@/components/LiveChat";
import RecentlyViewed from "@/components/RecentlyViewed";

export const metadata: Metadata = {
  title: "Shop All Products | Z-Expert Clothing",
  description: "Browse our complete collection of men's, women's, and kids' clothing. Quality everyday wear with fast delivery across Sri Lanka.",
  openGraph: {
    title: "Shop All Products | Z-Expert Clothing",
    description: "Browse our complete collection of men's, women's, and kids' clothing.",
    type: "website",
    url: "https://zexpert.com/shop",
  },
  keywords: ["clothing store", "men's clothing", "women's clothing", "kids clothing", "Sri Lanka", "WhatsApp order"],
};

export default function ShopPage() {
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
