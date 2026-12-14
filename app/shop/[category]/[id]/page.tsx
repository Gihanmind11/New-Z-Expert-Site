import type { Metadata } from "next";
import StoreProvider from "@/components/StoreProvider";
import { CursorFollower, PageTransition } from "@/components/PageTransitions";
import { ProductDetailClient } from "@/components/ProductDetailClient";
import { DEFAULT_PRODUCTS } from "@/lib/data";
import type { Product } from "@/lib/types";

// Helper to convert product ID to index
function productIdToIndex(productId: string): number {
  const normalized = productId.toLowerCase();
  const products = DEFAULT_PRODUCTS;
  return products.findIndex(p => p.n.toLowerCase().replace(/\s+/g, "-") === normalized);
}

export async function generateStaticParams() {
  const products = DEFAULT_PRODUCTS;
  return products.map(p => ({
    category: p.cat,
    id: p.n.toLowerCase().replace(/\s+/g, "-"),
  }));
}

export async function generateMetadata(
  props: { params: Promise<{ category: string; id: string }> },
  parent: any
): Promise<Metadata> {
  const products = DEFAULT_PRODUCTS;
  const { category, id } = await props.params;
  const productIndex = productIdToIndex(id);
  const product = products[productIndex];

  if (!product) {
    return {
      title: "Product Not Found | Z-Expert Clothing",
      description: "The product you're looking for doesn't exist.",
    };
  }

  return {
    title: `${product.n} | Z-Expert Clothing`,
    description: product.d,
    openGraph: {
      title: `${product.n} | Z-Expert Clothing`,
      description: product.d,
      url: `https://zexpert.com/shop/${category}/${id}`,
      images: [
        {
          url: `/images/products/${id}-1.jpg`,
          width: 800,
          height: 800,
          alt: product.n,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.n} | Z-Expert Clothing`,
      description: product.d,
    },
    keywords: [product.n, category, "clothing", "Sri Lanka"],
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ category: string; id: string }> }) {
  const products = DEFAULT_PRODUCTS;
  const { category, id } = await params;
  const productIndex = productIdToIndex(id);
  const product = products[productIndex];

  if (!product) {
    return (
      <div className="wrap" style={{ padding: "100px 22px", textAlign: "center" }}>
        <h2>Product Not Found</h2>
        <p>The product you're looking for doesn't exist.</p>
      </div>
    );
  }

  const sizes = product.sz || ["M", "L", "XL", "XXL"];
  const colors = product.cl || ["Navy", "White", "Black", "Sand"];

  return (
    <StoreProvider>
      <ProductDetailClient product={product} sizes={sizes} colors={colors} />
      <CursorFollower />
    </StoreProvider>
  );
}
