"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductIcon } from "@/lib/icons";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface RecentlyViewedProps {
  currentProduct?: string;
  onView?: (product: Product) => void;
}

const STORAGE_KEY = "zx-recently-viewed";
const MAX_ITEMS = 8;

export function useRecentlyViewed() {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

  const addProduct = (product: Product) => {
    setItems((prev) => {
      // Remove if already exists
      const filtered = prev.filter((p) => p.n !== product.n);
      // Add to front
      const updated = [product, ...filtered].slice(0, MAX_ITEMS);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const clearItems = () => {
    setItems([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  return { items, addProduct, clearItems };
}

export default function RecentlyViewed({ currentProduct, onView }: RecentlyViewedProps) {
  const { items, addProduct } = useRecentlyViewed();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show after a delay to not distract from main content
    const timer = setTimeout(() => setVisible(true), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Filter out current product
  const displayItems = items.filter((p) => p.n !== currentProduct).slice(0, 4);

  if (!visible || displayItems.length === 0) return null;

  return (
    <section className="recently-viewed-section">
      <div className="wrap">
        <div className="recently-header">
          <h2>Recently Viewed</h2>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="clear-btn"
            onClick={() => setVisible(false)}
          >
            Clear
          </Button>
        </div>
        <div className="recently-grid">
          {displayItems.map((product) => (
            <a
              key={product.n}
              href="#shop"
              className="recently-item"
              onClick={() => onView?.(product)}
            >
              <div className="recently-pic">
                {product.img ? (
                  <img src={product.img} alt={product.n} loading="lazy" />
                ) : (
                  <ProductIcon icon={product.ic} />
                )}
              </div>
              <div className="recently-info">
                <h4>{product.n}</h4>
                <span className="recently-price">{money(+product.p)}</span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
