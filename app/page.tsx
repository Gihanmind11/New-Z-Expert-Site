import Storefront from "@/components/Storefront";
import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import LiveChat from "@/components/LiveChat";
import RecentlyViewed from "@/components/RecentlyViewed";
import { FloatingAI } from "@/components/FloatingAI";

export default function Home() {
  return (
    <StoreProvider>
      <PageTransition>
        <Storefront />
        <RecentlyViewed />
        <LiveChat />
        <FloatingAI />
        <CursorFollower />
      </PageTransition>
    </StoreProvider>
  );
}
