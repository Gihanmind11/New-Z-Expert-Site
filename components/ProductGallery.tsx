"use client";

import { useState } from "react";
import { ProductIcon } from "@/lib/icons";
import type { Product } from "@/lib/types";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ProductGalleryProps {
  product: Product;
  images?: string[];
}

export default function ProductGallery({ product, images }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Placeholder images - in production, these would come from product data
  const displayImages = images || [
    product.img,
    product.img,
    product.img,
    product.img,
  ].filter(Boolean);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  if (displayImages.length === 0) {
    return (
      <div className="pic">
        <ProductIcon icon={product.ic} />
      </div>
    );
  }

  return (
    <>
      <div className="product-gallery">
        {/* Main Image with Zoom */}
        <div 
          className="gallery-main"
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setZoomed(true)}
          onMouseLeave={() => setZoomed(false)}
          onClick={() => setZoomed(true)}
        >
          {displayImages[selected] ? (
            <img 
              src={displayImages[selected]} 
              alt={product.n}
              className="gallery-img"
              style={{
                transform: zoomed ? 'scale(2)' : 'scale(1)',
                transformOrigin: `${mousePos.x}% ${mousePos.y}%`,
              }}
            />
          ) : (
            <ProductIcon icon={product.ic} />
          )}
          
          {/* Zoom indicator */}
          <div className="zoom-hint">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/>
              <path d="m21 21-4.35-4.35"/>
              <path d="M11 8v6M8 11h6"/>
            </svg>
          </div>

          {/* Badges */}
          {product.nw && (
            <span className="gallery-badge new">NEW</span>
          )}
          {product.o && +product.o > +product.p && (
            <span className="gallery-badge sale">
              -{Math.round((1 - +product.p / +product.o) * 100)}%
            </span>
          )}
        </div>

        {/* Thumbnails */}
        {displayImages.length > 1 && (
          <div className="gallery-thumbs">
            {displayImages.map((img, i) => (
              <button
                key={i}
                type="button"
                className={`thumb ${i === selected ? 'active' : ''}`}
                onClick={() => setSelected(i)}
                onMouseEnter={() => setSelected(i)}
              >
                {img ? (
                  <img src={img} alt={`${product.n} view ${i + 1}`} />
                ) : (
                  <ProductIcon icon={product.ic} />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Fullscreen Zoom Modal */}
      <Dialog open={zoomed} onOpenChange={setZoomed}>
        <DialogContent className="zoom-modal">
          <Button 
            className="x" 
            variant="ghost" 
            size="icon"
            onClick={() => setZoomed(false)}
          >
            ×
          </Button>
          <DialogTitle className="sr-only">{product.n} - Zoomed View</DialogTitle>
          {displayImages[selected] && (
            <img 
              src={displayImages[selected]} 
              alt={product.n}
              className="zoom-img"
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
