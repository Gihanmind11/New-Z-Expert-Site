"use client";

import { useState, useMemo } from "react";
import { DEFAULT_PRODUCTS } from "@/lib/data";
import type { Product } from "@/lib/types";
import { ProductIcon } from "@/lib/icons";
import { money } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useStore } from "./StoreProvider";

interface OutfitItem {
  product: Product;
  size: string;
  color: string;
}

const CATEGORIES = {
  tops: ["shirt", "hoodie", "jacket"],
  bottoms: ["pants", "shorts", "jeans"],
  full: ["dress", "jumpsuit"],
};

export default function OutfitMixer() {
  const { products, addLine, setDrawerOpen, showToast } = useStore();
  const [open, setOpen] = useState(false);
  const [selectedTop, setSelectedTop] = useState<OutfitItem | null>(null);
  const [selectedBottom, setSelectedBottom] = useState<OutfitItem | null>(null);

  const tops = useMemo(() => 
    products.filter(p => 
      p.cat !== "kids" && 
      (p.ic === "shirt" || p.ic === "hoodie")
    ).slice(0, 8),
  [products]);

  const bottoms = useMemo(() =>
    products.filter(p =>
      p.cat !== "kids" &&
      (p.ic === "pants" || p.ic === "shorts")
    ).slice(0, 8),
  [products]);

  const totalPrice = useMemo(() => {
    let total = 0;
    if (selectedTop) total += +selectedTop.product.p;
    if (selectedBottom) total += +selectedBottom.product.p;
    return total;
  }, [selectedTop, selectedBottom]);

  const handleAddOutfit = () => {
    if (selectedTop) {
      addLine({
        n: selectedTop.product.n,
        s: selectedTop.size,
        c: selectedTop.color,
        p: +selectedTop.product.p,
        q: 1,
      });
    }
    if (selectedBottom) {
      addLine({
        n: selectedBottom.product.n,
        s: selectedBottom.size,
        c: selectedBottom.color,
        p: +selectedBottom.product.p,
        q: 1,
      });
    }
    showToast("Outfit added to cart!");
    setDrawerOpen(true);
    setOpen(false);
  };

  const selectItem = (product: Product, type: "top" | "bottom") => {
    const item: OutfitItem = {
      product,
      size: product.sz?.[1] || "L",
      color: product.cl?.[0] || "Navy",
    };
    if (type === "top") {
      setSelectedTop(item);
    } else {
      setSelectedBottom(item);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className="outfit-mixer-btn"
        onClick={() => setOpen(true)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"/>
        </svg>
        Mix & Match Outfit
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="outfit-mixer-modal">
          <Button 
            className="x" 
            variant="ghost" 
            size="icon"
            onClick={() => setOpen(false)}
          >
            ×
          </Button>
          <DialogTitle>Create Your Outfit</DialogTitle>
          
          <div className="outfit-preview">
            <div className="outfit-slot">
              <span className="slot-label">Top</span>
              {selectedTop ? (
                <div className="outfit-item-preview">
                  {selectedTop.product.img ? (
                    <img src={selectedTop.product.img} alt={selectedTop.product.n} />
                  ) : (
                    <ProductIcon icon={selectedTop.product.ic} />
                  )}
                  <span className="item-name">{selectedTop.product.n}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="remove-btn"
                    onClick={() => setSelectedTop(null)}
                  >
                    ×
                  </Button>
                </div>
              ) : (
                <div className="outfit-empty">
                  <span>Select a top below</span>
                </div>
              )}
            </div>

            <div className="outfit-plus">+</div>

            <div className="outfit-slot">
              <span className="slot-label">Bottom</span>
              {selectedBottom ? (
                <div className="outfit-item-preview">
                  {selectedBottom.product.img ? (
                    <img src={selectedBottom.product.img} alt={selectedBottom.product.n} />
                  ) : (
                    <ProductIcon icon={selectedBottom.product.ic} />
                  )}
                  <span className="item-name">{selectedBottom.product.n}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="remove-btn"
                    onClick={() => setSelectedBottom(null)}
                  >
                    ×
                  </Button>
                </div>
              ) : (
                <div className="outfit-empty">
                  <span>Select a bottom below</span>
                </div>
              )}
            </div>
          </div>

          <div className="outfit-total">
            Total: <strong>{money(totalPrice)}</strong>
          </div>

          <div className="outfit-selection">
            <div className="selection-section">
              <h4>Tops</h4>
              <div className="selection-grid">
                {tops.map((product) => (
                  <button
                    key={product.n}
                    type="button"
                    className={`selection-item ${selectedTop?.product.n === product.n ? "selected" : ""}`}
                    onClick={() => selectItem(product, "top")}
                  >
                    {product.img ? (
                      <img src={product.img} alt={product.n} />
                    ) : (
                      <ProductIcon icon={product.ic} />
                    )}
                    <span className="item-title">{product.n}</span>
                    <span className="item-price">{money(+product.p)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="selection-section">
              <h4>Bottoms</h4>
              <div className="selection-grid">
                {bottoms.map((product) => (
                  <button
                    key={product.n}
                    type="button"
                    className={`selection-item ${selectedBottom?.product.n === product.n ? "selected" : ""}`}
                    onClick={() => selectItem(product, "bottom")}
                  >
                    {product.img ? (
                      <img src={product.img} alt={product.n} />
                    ) : (
                      <ProductIcon icon={product.ic} />
                    )}
                    <span className="item-title">{product.n}</span>
                    <span className="item-price">{money(+product.p)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="outfit-actions">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedTop(null);
                setSelectedBottom(null);
              }}
            >
              Clear All
            </Button>
            <Button
              type="button"
              className="btn solid"
              disabled={!selectedTop && !selectedBottom}
              onClick={handleAddOutfit}
            >
              Add to Cart
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
