"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useStore } from "./StoreProvider";
import type { Product } from "@/lib/types";
import { CMAP } from "@/lib/data";

interface ProductGalleryProps {
  product: Product;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const colors = product.cl || ["Navy", "White", "Black", "Sand"];
  const [selectedColor, setSelectedColor] = useState(colors[0]);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isZoomed, setIsZoomed] = useState(false);

  // Use placeholder images with color variation
  const getImageUrl = (color: string, index: number) => {
    const colorKey = color.toLowerCase().replace(/\s+/g, "-");
    // Try to use actual product image if available, otherwise use placeholder
    return `/images/products/${product.n.toLowerCase().replace(/\s+/g, "-")}-${index + 1}-${colorKey}.jpg`;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    });
  };

  const colorImages: Record<string, number> = {};
  colors.forEach((color, i) => {
    colorImages[color] = i;
  });

  return (
    <div className="product-gallery">
      <div
        className="gallery-main"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setIsZoomed(false)}
        onMouseEnter={() => setIsZoomed(true)}
        onClick={() => setIsZoomed(!isZoomed)}
      >
        {isZoomed && (
          <div
            className="zoom-lens"
            style={{
              position: "absolute",
              width: "120px",
              height: "120px",
              background: `url(${getImageUrl(selectedColor, colorImages[selectedColor] || 0)}) center/150% no-repeat`,
              left: `${zoomPos.x * 100 - 60}px`,
              top: `${zoomPos.y * 100 - 60}px`,
              borderRadius: "50%",
              border: "2px solid #fff",
              boxShadow: "0 0 10px rgba(0,0,0,0.3)",
              pointerEvents: "none",
              zIndex: 20,
            }}
          />
        )}
        <Image
          src={getImageUrl(selectedColor, colorImages[selectedColor] || 0)}
          alt={`${product.n} - ${selectedColor}`}
          width={400}
          height={400}
          className="gallery-img"
          loading="eager"
          priority={true}
          sizes="(max-width: 768px) 100vw, 50vw"
        />
        <div className="zoom-hint">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            <line x1="11" y1="8" x2="11" y2="14"></line>
            <line x1="8" y1="11" x2="14" y2="11"></line>
          </svg>
        </div>
        {product.nw && <div className="gallery-badge new">New</div>}
      </div>
      
      <div className="gallery-thumbs">
        {colors.map((color) => (
          <div
            key={color}
            className={`thumb ${color === selectedColor ? "active" : ""}`}
            onClick={() => setSelectedColor(color)}
            style={{ cursor: "pointer" }}
            title={color}
          >
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "8px",
                background: CMAP[color.toLowerCase()] || "#888",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                <polyline points="21 15 16 10 5 21"></polyline>
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
