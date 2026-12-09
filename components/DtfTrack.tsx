"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "./StoreProvider";

const GARMENT_COLOURS = [
  { name: "Midnight Black", col: "#111625", tc: "#f3bd55" },
  { name: "Royal Navy", col: "#0c2266", tc: "#ffffff" },
  { name: "Crisp White", col: "#f4f7fc", tc: "#173a63" },
  { name: "Olive Green", col: "#55663b", tc: "#f3bd55" },
] as const;

const PLACEMENTS = [
  { id: "a3", name: "A3 Center Chest (Bold)" },
  { id: "a6", name: "A6 Left Pocket Logo" },
] as const;

export function DtfSection() {
  const { waLink } = useStore();
  const [colIdx, setColIdx] = useState(0);
  const [ps, setPs] = useState<(typeof PLACEMENTS)[number]["id"]>("a3");
  const [text, setText] = useState("Z-EXPERT");
  const [gsize, setGsize] = useState("Size: L");
  const [qty, setQty] = useState("1");

  const garment = GARMENT_COLOURS[colIdx];
  const placement = PLACEMENTS.find(p => p.id === ps) ?? PLACEMENTS[0];

  const send = () => {
    const t = text.trim() || "Custom Graphic";
    const n = Math.max(1, +qty || 1);
    const msg =
      `Hi Z-Expert Clothing! I'd like to order a Custom DTF Printed T-Shirt:\n\n` +
      `• Colour: ${garment.name}\n• Print Placement: ${placement.name}\n` +
      `• Print Text / Design: "${t}"\n• ${gsize}\n• Quantity: ${n}\n\n` +
      `Please share pricing and mockup confirmation.`;
    window.open(waLink(msg), "_blank");
  };

  return (
    <section className="dtf-sec" id="custom-dtf">
      <div className="wrap">
        <div className="dtf-grid">
          <div>
            <span className="hero-badge" style={{ marginBottom: 12 }}><i /> Custom Apparel &amp; DTF Lab</span>
            <p className="sec-index"><b>04</b> Custom print lab</p>
            <h2>Design your own custom T-shirt</h2>
            <p className="lead">
              Need custom DTF printed tees for your brand, crew, event, or personal style? Preview your tee colour, print placement (A3 full front or A6 chest logo), and send your mockup straight to WhatsApp.
            </p>
            <div className="dtf-opts">
              <div>
                <small style={{ display: "block", color: "var(--soft)", marginBottom: 6, fontWeight: 600 }}>1. Choose garment colour</small>
                <div className="dtf-row" id="dtf-cols">
                  {GARMENT_COLOURS.map((g, i) => (
                    <Button
                      key={g.name} type="button" size="sm"
                      variant={i === colIdx ? "default" : "outline"}
                      className={"dtf-pill" + (i === colIdx ? " on" : "")}
                      onClick={() => setColIdx(i)}
                    >
                      {g.name}
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <small style={{ display: "block", color: "var(--soft)", marginBottom: 6, fontWeight: 600 }}>2. Print size &amp; placement</small>
                <div className="dtf-row" id="dtf-sz">
                  {PLACEMENTS.map(p => (
                    <Button
                      key={p.id} type="button" size="sm"
                      variant={p.id === ps ? "default" : "outline"}
                      className={"dtf-pill" + (p.id === ps ? " on" : "")}
                      onClick={() => setPs(p.id)}
                    >
                      {p.name}
                    </Button>
                  ))}
                </div>
              </div>
              <Label htmlFor="dtf-txt" className="sr-only">Custom print text</Label>
              <Input
                id="dtf-txt" maxLength={24} placeholder="Type custom text or brand name (e.g. Z-EXPERT)"
                value={text}
                onChange={e => setText(e.target.value)}
              />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <Label htmlFor="dtf-gsize" className="sr-only">Garment size</Label>
                <Select value={gsize} onValueChange={setGsize}>
                  <SelectTrigger id="dtf-gsize" className="dtf-select" aria-label="Garment size"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Size: M">Size: M</SelectItem>
                    <SelectItem value="Size: L">Size: L</SelectItem>
                    <SelectItem value="Size: XL">Size: XL</SelectItem>
                    <SelectItem value="Size: XXL">Size: XXL</SelectItem>
                  </SelectContent>
                </Select>
                <Label htmlFor="dtf-qty" className="sr-only">Quantity</Label>
                <Input
                  id="dtf-qty" type="number" min="1" placeholder="Qty"
                  value={qty} onChange={e => setQty(e.target.value)}
                />
              </div>
              <Button type="button" variant="default" className="btn solid" id="dtf-send" onClick={send}>
                Order Custom Print on WhatsApp
              </Button>
            </div>
          </div>
          <div className="dtf-preview">
            <div className="tee-stage">
              <svg id="tee-svg" style={{ color: garment.col }} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
                <path d="M22 6l-16 9 6 12 6-3v31h28V24l6 3 6-12-16-9c-1 5-5 8-10 8s-9-3-10-8z" />
              </svg>
              <div className={"tee-print" + (ps === "a6" ? " a6" : "")} id="tee-print" style={{ color: garment.tc }}>
                {text.trim() || "Z-EXPERT"}
              </div>
            </div>
            <b style={{ display: "block", fontSize: 16 }}>Live DTF Mockup Preview</b>
            <small style={{ color: "var(--soft)" }}>300 DPI CMYK Direct-to-Film transfer &bull; Wash-tested for 60+ cycles</small>
          </div>
        </div>
      </div>
    </section>
  );
}

const ZONES = [
  ["Southern Province", "Galle, Elpitiya, Matara • 1–2 days"],
  ["Western Province", "Colombo, Gampaha, Kalutara • 1–3 days"],
  ["Central & Sabaragamuwa", "Kandy, Ratnapura, Kegalle • 2–4 days"],
  ["Island-Wide Courier", "All other districts • 3–5 days"],
] as const;

const STAGES: [string, number][] = [
  ["Order Confirmed", 1],
  ["Quality Checked & Packed", 2],
  ["In Transit to Your Town", 3],
  ["Out for Delivery", 3],
];
const STEP_LABELS = ["Confirmed", "Packed", "In Transit", "Delivered"];

export function TrackSection() {
  const { showToast } = useStore();
  const [input, setInput] = useState("");
  const [title, setTitle] = useState("Sample Order #ZX-2026");
  const [stat, setStat] = useState("Out for Delivery");
  const [done, setDone] = useState(3);

  const track = () => {
    const v = input.trim();
    if (!v) { showToast("Enter an Order ID or mobile number"); return; }
    const code = v.toUpperCase().startsWith("ZX") ? v.toUpperCase() : "ZX-" + v.slice(-4);
    const pick = STAGES[code.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % STAGES.length];
    setTitle("Order #" + code);
    setStat(pick[0]);
    setDone(pick[1]);
    showToast("Tracking updated for " + code);
  };

  return (
    <section id="track" style={{ paddingTop: 0 }}>
      <div className="wrap">
        <div className="track-box">
          <div>
            <p className="sec-index"><b>09</b> Delivery &amp; tracking</p>
            <h2 style={{ fontSize: "clamp(24px,3.2vw,34px)" }}>Island-wide delivery &amp; tracking</h2>
            <p className="lead" style={{ marginBottom: 10 }}>
              Dispatched daily from Southern Province with trusted courier partners across all 25 districts.
            </p>
            <div className="zones">
              {ZONES.map(([z, s]) => (
                <div className="zone" key={z}><b>{z}</b><span>{s}</span></div>
              ))}
            </div>
          </div>
          <div>
            <b style={{ fontSize: 17, display: "block", marginBottom: 4 }}>Check your order status</b>
            <small style={{ color: "var(--mute)" }}>
              Enter your WhatsApp order ID (e.g. <code>ZX-2026</code>) or mobile number to view courier progress.
            </small>
            <div className="trk-form">
              <Label htmlFor="trk-in" className="sr-only">Order ID or mobile number</Label>
              <Input
                id="trk-in" placeholder="Order ID or mobile (e.g. ZX-2026)"
                value={input} onChange={e => setInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") track(); }}
              />
              <Button type="button" variant="default" className="btn solid" id="trk-btn" style={{ padding: "12px 18px" }} onClick={track}>
                Track
              </Button>
            </div>
            <div className="trk-res" id="trk-out">
              <div>
                <b id="trk-title">{title}</b> &mdash;{" "}
                <span id="trk-stat" style={{ color: "#16a34a", fontWeight: 700 }}>{stat}</span>
              </div>
              <div className="steps">
                {STEP_LABELS.map((label, i) => (
                  <div className={"step" + (i < done ? " done" : "")} key={label}>
                    <i>{i + 1}</i>{label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
