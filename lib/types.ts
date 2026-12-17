export type Category = "men" | "women" | "kids";

export interface Product {
  n: string;
  cat: Category;
  d?: string;
  p: number;
  o?: number;
  r?: number;
  rv?: number;
  sd?: string;
  st?: number;
  ic?: string;
  nw?: 1;
  sz?: string[];
  cl?: string[];
  img?: string;
}

export interface CartLine {
  n: string;
  s: string;
  c: string;
  p: number;
  q: number;
}

export interface ShopCfg {
  phone: string;
  email: string;
  facebook: string;
  promo: string;
  promoPct: number;
  hours: string;
}

export interface ShopSettings {
  cfg?: Partial<ShopCfg>;
  fee?: number;
  freeOver?: number;
}

export type SortKey = "def" | "lo" | "hi" | "rt" | "off";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  /** ISO timestamp */
  date: string;
  customer: { name: string; phone: string; address: string };
  lines: CartLine[];
  subtotal: number;
  discount: number;
  delivery: number;
  total: number;
  payment: string;
  status: OrderStatus;
}
