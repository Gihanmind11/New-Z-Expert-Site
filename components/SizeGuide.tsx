"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

type ChartKey = "men" | "women" | "kids";

const CHARTS: Record<ChartKey, { label: string; sizes: string[]; chest: number[]; length: number[]; shoulder: number[]; sleeve: number[] }> = {
  men: {
    label: "Men",
    sizes: ["S", "M", "L", "XL", "XXL"],
    chest: [48, 51, 54, 57, 60],
    length: [68, 70, 72, 74, 76],
    shoulder: [44, 46, 48, 50, 52],
    sleeve: [20, 21, 22, 23, 24],
  },
  women: {
    label: "Women",
    sizes: ["XS", "S", "M", "L", "XL"],
    chest: [42, 45, 48, 51, 54],
    length: [62, 64, 66, 68, 70],
    shoulder: [36, 38, 40, 42, 44],
    sleeve: [22, 23, 24, 25, 26],
  },
  kids: {
    label: "Kids",
    sizes: ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"],
    chest: [28, 30, 32, 34, 36],
    length: [40, 44, 48, 52, 56],
    shoulder: [24, 26, 28, 30, 32],
    sleeve: [12, 13, 14, 15, 16],
  },
};

function TeeDiagram() {
  const line = "#b27b18";
  return (
    <svg viewBox="0 0 400 340" role="img" aria-label="T-shirt measuring diagram: A chest width, B body length, C shoulder width, D sleeve length">
      <path
        d="M148 62 L92 88 L64 156 L112 172 L112 292 L288 292 L288 172 L336 156 L308 88 L252 62 Q200 98 148 62 Z"
        fill="rgba(91,151,230,.12)" stroke="var(--navy)" strokeWidth="2.5" strokeLinejoin="round"
      />
      {/* A chest */}
      <line x1="122" y1="140" x2="278" y2="140" stroke={line} strokeWidth="2" strokeDasharray="6 5" />
      <line x1="122" y1="132" x2="122" y2="148" stroke={line} strokeWidth="2" />
      <line x1="278" y1="132" x2="278" y2="148" stroke={line} strokeWidth="2" />
      {/* B length */}
      <line x1="318" y1="70" x2="318" y2="292" stroke={line} strokeWidth="2" strokeDasharray="6 5" />
      <line x1="310" y1="70" x2="326" y2="70" stroke={line} strokeWidth="2" />
      <line x1="310" y1="292" x2="326" y2="292" stroke={line} strokeWidth="2" />
      {/* C shoulder */}
      <line x1="152" y1="82" x2="248" y2="82" stroke={line} strokeWidth="2" strokeDasharray="6 5" />
      {/* D sleeve */}
      <line x1="84" y1="104" x2="104" y2="158" stroke={line} strokeWidth="2" strokeDasharray="6 5" />
      {([
        ["A", 288, 140], ["B", 326, 185], ["C", 252, 74], ["D", 66, 128],
      ] as const).map(([letter, x, y]) => (
        <g key={letter}>
          <circle cx={x} cy={y} r="13" fill="var(--amber)" stroke="#171000" strokeWidth="1" />
          <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#171000" fontFamily="Manrope,sans-serif">{letter}</text>
        </g>
      ))}
    </svg>
  );
}

export default function SizeGuide() {
  const [chart, setChart] = useState<ChartKey>("men");
  const [unit, setUnit] = useState<"cm" | "in">("cm");
  const data = CHARTS[chart];
  const fmt = (v: number) => (unit === "cm" ? String(v) : (v / 2.54).toFixed(1));

  return (
    <section id="size-guide">
      <div className="wrap">
        <p className="sec-index"><b>08</b> Size guide</p>
        <h2>Measure once. <span className="gt">Find your fit.</span></h2>
        <p className="lead">Lay a favourite tee flat, compare it with the chart, then pick your size with confidence.</p>
        <div className="sg-grid">
          <div className="sg-diagram">
            <TeeDiagram />
          </div>
          <div>
            <ol className="sg-steps">
              <li><b>1.</b><span>Lay your tee flat without stretching it.</span></li>
              <li><b>2.</b><span>Measure across the chest (A) and from shoulder to hem (B).</span></li>
              <li><b>3.</b><span>Compare with the chart for your collection below.</span></li>
            </ol>
            <div className="sg-controls" role="group" aria-label="Size chart collection">
              {(Object.keys(CHARTS) as ChartKey[]).map(k => (
                <Button
                  key={k} type="button" size="sm"
                  variant={chart === k ? "default" : "outline"}
                  className="chip" aria-pressed={chart === k}
                  onClick={() => setChart(k)}
                >
                  {CHARTS[k].label}
                </Button>
              ))}
              <span style={{ width: 8 }} />
              <Button type="button" size="sm" variant={unit === "cm" ? "default" : "outline"} className="chip" aria-pressed={unit === "cm"} onClick={() => setUnit("cm")}>cm</Button>
              <Button type="button" size="sm" variant={unit === "in" ? "default" : "outline"} className="chip" aria-pressed={unit === "in"} onClick={() => setUnit("in")}>inches</Button>
            </div>
            <div className="sg-tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Size</th>
                    <th>A · Chest ({unit})</th>
                    <th>B · Length ({unit})</th>
                    <th>C · Shoulder ({unit})</th>
                    <th>D · Sleeve ({unit})</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sizes.map((s, i) => (
                    <tr key={s}>
                      <td><b>{s}</b></td>
                      <td>{fmt(data.chest[i])}</td>
                      <td>{fmt(data.length[i])}</td>
                      <td>{fmt(data.shoulder[i])}</td>
                      <td>{fmt(data.sleeve[i])}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p style={{ color: "var(--mute)", fontSize: 13, marginTop: 12 }}>
              Between sizes? Size up for a relaxed fit, or message us your usual size on WhatsApp and we will confirm before dispatch.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
