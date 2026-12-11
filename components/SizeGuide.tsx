"use client";

import { useState, useMemo } from "react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface SizeGuideProps {
  category: "men" | "women" | "kids";
  sizes?: string[];
}

interface MenSizeRow {
  size: string;
  chest: string;
  waist: string;
  hip: string;
  height: string;
}

interface WomenSizeRow {
  size: string;
  bust: string;
  waist: string;
  hip: string;
  height: string;
}

interface KidsSizeRow {
  size: string;
  height: string;
  chest: string;
  waist: string;
}

const MEN_SIZE_CHART: MenSizeRow[] = [
  { size: "S", chest: "92", waist: "80", hip: "96", height: "170-175" },
  { size: "M", chest: "98", waist: "86", hip: "102", height: "175-180" },
  { size: "L", chest: "104", waist: "92", hip: "108", height: "180-185" },
  { size: "XL", chest: "112", waist: "100", hip: "116", height: "185-190" },
  { size: "XXL", chest: "120", waist: "108", hip: "124", height: "190-195" },
];

const WOMEN_SIZE_CHART: WomenSizeRow[] = [
  { size: "S", bust: "86", waist: "68", hip: "92", height: "160-165" },
  { size: "M", bust: "92", waist: "74", hip: "98", height: "165-170" },
  { size: "L", bust: "98", waist: "80", hip: "104", height: "170-175" },
  { size: "XL", bust: "106", waist: "88", hip: "112", height: "175-180" },
];

const KIDS_SIZE_CHART: KidsSizeRow[] = [
  { size: "1-2Y", height: "80-90", chest: "48-52", waist: "46-50" },
  { size: "3-4Y", height: "95-105", chest: "54-58", waist: "52-56" },
  { size: "5-6Y", height: "110-120", chest: "60-64", waist: "58-62" },
  { size: "7-8Y", height: "125-135", chest: "66-70", waist: "64-68" },
];

export default function SizeGuide({ category, sizes }: SizeGuideProps) {
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [suggested, setSuggested] = useState("");

  const chart = useMemo(() => {
    switch (category) {
      case "men":
        return MEN_SIZE_CHART;
      case "women":
        return WOMEN_SIZE_CHART;
      case "kids":
        return KIDS_SIZE_CHART;
      default:
        return MEN_SIZE_CHART;
    }
  }, [category]);

  const calculateSize = () => {
    const h = parseInt(height);
    const w = parseInt(weight);
    
    if (!h || !w) {
      setSuggested("Please enter both height and weight");
      return;
    }

    let sizeIndex = 0;
    
    if (category === "kids") {
      if (h >= 80 && h <= 90) sizeIndex = 0;
      else if (h <= 105) sizeIndex = 1;
      else if (h <= 120) sizeIndex = 2;
      else sizeIndex = 3;
    } else {
      if (w < 60) sizeIndex = 0;
      else if (w < 70) sizeIndex = 1;
      else if (w < 85) sizeIndex = 2;
      else if (w < 95) sizeIndex = 3;
      else sizeIndex = 4;
      
      if (h > 185) sizeIndex = Math.min(sizeIndex + 1, chart.length - 1);
      if (h < 165) sizeIndex = Math.max(sizeIndex - 1, 0);
    }

    const size = chart[Math.min(sizeIndex, chart.length - 1)]?.size || "M";
    setSuggested(`Recommended: ${size}`);
  };

  const renderCell = (row: MenSizeRow | WomenSizeRow | KidsSizeRow): ReactNode => {
    if (category === "kids") {
      const kidsRow = row as KidsSizeRow;
      return (
        <>
          <td>{kidsRow.height}</td>
          <td>{kidsRow.chest}</td>
          <td>{kidsRow.waist}</td>
        </>
      );
    } else if (category === "men") {
      const menRow = row as MenSizeRow;
      return (
        <>
          <td>{menRow.chest}</td>
          <td>{menRow.waist}</td>
          <td>{menRow.hip}</td>
          <td>{menRow.height}</td>
        </>
      );
    } else {
      const womenRow = row as WomenSizeRow;
      return (
        <>
          <td>{womenRow.bust}</td>
          <td>{womenRow.waist}</td>
          <td>{womenRow.hip}</td>
          <td>{womenRow.height}</td>
        </>
      );
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="size-guide-btn"
        onClick={() => setOpen(true)}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg>
        Size Guide
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="size-guide-modal">
          <DialogTitle>Size Guide - {category.charAt(0).toUpperCase() + category.slice(1)}</DialogTitle>
          
          {/* Size Calculator */}
          <div className="size-calculator">
            <h4>Find Your Size</h4>
            <div className="calc-inputs">
              <div>
                <Label htmlFor="height">Height (cm)</Label>
                <Input
                  id="height"
                  type="number"
                  placeholder="175"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="weight">Weight (kg)</Label>
                <Input
                  id="weight"
                  type="number"
                  placeholder="70"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                />
              </div>
            </div>
            <Button type="button" onClick={calculateSize} className="calc-btn">
              Calculate
            </Button>
            {suggested && <p className="suggested-size">{suggested}</p>}
          </div>

          {/* Size Chart Table */}
          <div className="size-chart-wrap">
            <h4>Size Chart (cm)</h4>
            <table className="size-chart-table">
              <thead>
                <tr>
                  <th>Size</th>
                  {category === "kids" ? (
                    <>
                      <th>Height</th>
                      <th>Chest</th>
                      <th>Waist</th>
                    </>
                  ) : (
                    <>
                      <th>{category === "women" ? "Bust" : "Chest"}</th>
                      <th>Waist</th>
                      <th>Hip</th>
                      <th>Height</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {chart.map((row) => (
                  <tr 
                    key={row.size}
                    className={sizes?.includes(row.size) ? "available" : ""}
                  >
                    <td><strong>{row.size}</strong></td>
                    {renderCell(row)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Tips */}
          <div className="size-tips">
            <h4>Measuring Tips</h4>
            <ul>
              <li><strong>Chest:</strong> Measure around the fullest part under arms</li>
              <li><strong>Waist:</strong> Measure around natural waistline</li>
              <li><strong>Hip:</strong> Measure around the widest part of hips</li>
              <li><strong>Height:</strong> Stand straight against a wall</li>
            </ul>
            <p className="tip-note">💡 If between sizes, go up for loose fit, down for fitted look</p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
