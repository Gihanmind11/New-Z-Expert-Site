import Storefront from "@/components/Storefront";
import StoreProvider from "@/components/StoreProvider";

export default function Home() {
  return (
    <StoreProvider>
      <Storefront />
    </StoreProvider>
  );
}
