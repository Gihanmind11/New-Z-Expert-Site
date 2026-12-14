"use client";

import { useState } from "react";
import { ProductGallery } from "@/components/ProductGallery";
import { Button } from "@/components/ui/button";
import { useStore } from "@/components/StoreProvider";
import type { Product } from "@/lib/types";
import { CMAP } from "@/lib/data";

interface ProductDetailClientProps {
  product: Product;
  sizes: string[];
  colors: string[];
}

export function ProductDetailClient({ product, sizes, colors }: ProductDetailClientProps) {
  const { addLine, showToast } = useStore();

  const addToCart = () => {
    addLine({
      n: product.n,
      s: sizes[0],
      c: colors[0],
      p: product.p,
      q: 1,
    });
    showToast(`${product.n} added to cart!`);
  };

  return (
    <main id="top" style={{ padding: "76px 0" }}>
      <div className="wrap">
        <h1>{product.n}</h1>
        <p className="lead" style={{ fontSize: "18px", margin: "10px 0 30px" }}>{product.d}</p>
        
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "40px", alignItems: "center" }}>
          <ProductGallery product={product} />
          
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div>
              <div style={{ fontSize: "32px", fontWeight: "700", color: "var(--navy)" }}>
                {new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" }).format(product.p)}
              </div>
              <div style={{ fontSize: "16px", color: "var(--mute)", textDecoration: "line-through", marginTop: "5px" }}>
                {product.o && new Intl.NumberFormat("en-LK", { style: "currency", currency: "LKR" }).format(product.o)}
              </div>
            </div>

            <div style={{ padding: "16px", background: "var(--card)", borderRadius: "12px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "12px", marginBottom: "16px" }}>
                {colors.map(color => (
                  <div key={color} style={{ 
                    width: "40px", 
                    height: "40px", 
                    borderRadius: "50%",
                    background: CMAP[color] || "#888",
                    border: "2px solid var(--edge)",
                    cursor: "pointer"
                  }} title={color} aria-label={color} />
                ))}
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {sizes.map(size => (
                  <button
                    key={size}
                    style={{
                      padding: "8px 16px",
                      border: "1.5px solid var(--line)",
                      borderRadius: "8px",
                      background: "transparent",
                      color: "var(--text)",
                      cursor: "pointer",
                      fontWeight: "600",
                    }}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <Button 
              size="lg" 
              style={{ padding: "16px 24px", fontSize: "16px" }}
              onClick={addToCart}
            >
              Add to Cart
            </Button>

            <div style={{ padding: "16px", background: "var(--card)", borderRadius: "12px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Product Details</h3>
              <ul style={{ margin: 0, paddingLeft: "20px", color: "var(--mute)" }}>
                <li>High quality {product.cat === "men" ? "men's" : product.cat === "women" ? "women's" : "kids'"} apparel</li>
                <li>Comfortable and durable fabric</li>
                <li>Available in multiple sizes and colors</li>
                <li>Fast delivery across Sri Lanka</li>
              </ul>
            </div>

            <div style={{ padding: "16px", background: "var(--card)", borderRadius: "12px" }}>
              <h3 style={{ margin: "0 0 12px", fontSize: "18px" }}>Rating</h3>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "24px" }}>★</span>
                <span style={{ fontWeight: "700" }}>{product.r}</span>
                <span style={{ color: "var(--mute)" }}>({product.rv} reviews)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
