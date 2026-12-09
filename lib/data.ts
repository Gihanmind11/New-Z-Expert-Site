import type { CartLine, Product, ShopCfg } from "./types";
import rawData from "./products.json";

export const DEFAULT_PRODUCTS = (rawData as { products: Product[] }).products;

export const DEFAULT_CFG: ShopCfg = {
  phone: "94775618752",
  email: "hello@example.com",
  facebook: "https://facebook.com/",
  promo: "ZEXPERT10",
  promoPct: 0.1,
  hours: "Mon to Sat, 9:00 AM to 7:00 PM",
};

export const DEFAULT_FEE = 400;
export const DEFAULT_FREE_OVER = 10000;

export const CMAP: Record<string, string> = {
  navy: "#0a1450", white: "#eef3fb", black: "#14161c", sand: "#d9c3a0",
  olive: "#6b7a4b", red: "#d64545", blue: "#2f6fdb", green: "#2e9b5f",
  grey: "#8a8fa6", gray: "#8a8fa6", maroon: "#7a1f2b", pink: "#f08fb0",
  yellow: "#f2c744", brown: "#7a5230", beige: "#e6d5b8", purple: "#6b4bb8",
  orange: "#f08a24",
};

export const PALETTES: [string, string[]][] = [
  ["Royal Navy & Gold", ["#07143f", "#10245f", "#030b29", "#29427f", "#cbd8f7", "#79a9ff", "#f3bd55", "#171000"]],
  ["Obsidian & Champagne", ["#121318", "#1e2029", "#090a0d", "#383c4d", "#d6dae8", "#9fb3ff", "#e8c068", "#161100"]],
  ["Emerald & Warm Sand", ["#082922", "#103d33", "#041713", "#285e52", "#c8e6df", "#6ee7b7", "#f0be59", "#171100"]],
  ["Burgundy & Amber", ["#2b0914", "#451021", "#18040b", "#6e223b", "#f2ccd8", "#ff8fb1", "#f5bd58", "#1a1000"]],
  ["Slate & Coral", ["#152238", "#203354", "#0b1320", "#3b5580", "#cdd9ed", "#82b1ff", "#ff8a5b", "#1f0a00"]],
  ["Forest & Brass", ["#132618", "#1d3b25", "#09140c", "#365c40", "#cde3d3", "#86efac", "#eab308", "#171200"]],
];
export const PALETTE_VARS = ["--navy", "--navy2", "--deep", "--edge", "--soft", "--accent", "--amber", "--onamber"];

/** [label, discount fraction, free-delivery flag] */
export const SPIN_PRIZES: [string, number, number][] = [
  ["5% OFF", 0.05, 0],
  ["10% OFF", 0.1, 0],
  ["Free delivery", 0, 1],
  ["5% OFF", 0.05, 0],
  ["15% OFF", 0.15, 0],
  ["10% OFF", 0.1, 0],
];

export const LIVE_FEED: [string, string][] = [
  ["Sanduni from Colombo", "ordered Summer Breeze Midi Dress"],
  ["Tharindu from Galle", "ordered Z-Expert Signature Oversized Tee"],
  ["Nimesha from Matara", "ordered Kids Stretch Denim Cargo Shorts"],
  ["Chamara from Kandy", "ordered The Weekend Essential Set"],
  ["Dilshan from Elpitiya", "ordered Essential Streetwear Hoodie"],
];

export interface Bundle {
  tag: string;
  title: string;
  blurb: string;
  items: string[];
  price: number;
  was: number;
  save: string;
  lines: CartLine[];
}

export const BUNDLES: Bundle[] = [
  {
    tag: "Men's Smart Casual",
    title: "The Weekend Essential Set",
    blurb: "Sharp everyday pairing built for Sri Lankan weather—breathable polo matched with flexible stretch chinos.",
    items: ["Everyday Pique Polo (Navy, L)", "Slim Stretch Chino Pants (Sand, L)", "Free priority packaging included"],
    price: 7100, was: 8280, save: "SAVE LKR 1,180",
    lines: [
      { n: "Everyday Pique Polo", s: "L", c: "Navy", p: 2900, q: 1 },
      { n: "Slim Stretch Chino Pants", s: "L", c: "Sand", p: 4200, q: 1 },
    ],
  },
  {
    tag: "Streetwear Drop",
    title: "Signature Urban Duo",
    blurb: "Our heavyweight oversized DTF tee layered with the fleece streetwear hoodie for cool evenings and travel.",
    items: ["Z-Expert Signature Oversized Tee (Black, L)", "Essential Streetwear Hoodie (Navy, L)", "High-durability 300 DPI DTF print"],
    price: 6690, was: 8080, save: "SAVE LKR 1,390",
    lines: [
      { n: "Z-Expert Signature Oversized Tee", s: "L", c: "Black", p: 2690, q: 1 },
      { n: "Essential Streetwear Hoodie", s: "L", c: "Navy", p: 4000, q: 1 },
    ],
  },
  {
    tag: "Kids Active Pack",
    title: "Little Explorer Play Combo",
    blurb: "Tough stretch denim cargo shorts paired with a soft ring-spun cotton tee for non-stop comfort.",
    items: ["Kids Stretch Denim Cargo Shorts (Blue, 5-6Y)", "Kids Play Cotton T-Shirt (White, 5-6Y)", "Reinforced double-stitched seams"],
    price: 2990, was: 3680, save: "SAVE LKR 690",
    lines: [
      { n: "Kids Stretch Denim Cargo Shorts", s: "5-6Y", c: "Blue", p: 1690, q: 1 },
      { n: "Kids Play Cotton T-Shirt", s: "5-6Y", c: "White", p: 1300, q: 1 },
    ],
  },
];
