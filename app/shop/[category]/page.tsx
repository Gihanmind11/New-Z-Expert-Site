import type { Metadata, ResolvingMetadata } from "next";
import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import Storefront from "@/components/Storefront";
import LiveChat from "@/components/LiveChat";
import { DEFAULT_PRODUCTS, CMAP } from "@/lib/data";
import type { Product } from "@/lib/types";

type Props = {
  params: Promise<{
    category: string;
  }>;
};

export async function generateMetadata(
  props: { params: Promise<{ category: string }> },
  parent: ResolvingMetadata
): Promise<Metadata> {
  const categoryNames: Record<string, string> = {
    men: "Men's Clothing",
    women: "Women's Clothing",
    kids: "Kids' Clothing",
  };

  const { category } = await props.params;
  const categoryName = categoryNames[category] || "Clothing";

  return {
    title: `${categoryName} | Z-Expert Clothing`,
    description: `Shop ${categoryName} from Z-Expert Clothing. Quality everyday wear for ${category} with fast delivery across Sri Lanka.`,
    openGraph: {
      title: `${categoryName} | Z-Expert Clothing`,
      description: `Shop ${categoryNames[category] || "clothing"} from Z-Expert Clothing.`,
      type: "website",
      url: `https://zexpert.com/shop/${category}`,
    },
    keywords: [category, "clothing", "Sri Lanka", "WhatsApp order"],
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return (
    <StoreProvider>
      <PageTransition>
        <Storefront />
        <LiveChat />
        <CursorFollower />
      </PageTransition>
    </StoreProvider>
  );
}
