import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** shadcn/ui classname helper */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const money = (v: number) => "LKR " + v.toLocaleString("en-US");

/** Small confetti burst at (x, y) — same effect as the original page. */
export function burst(x: number, y: number, n: number) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const st = getComputedStyle(document.documentElement);
  const cs = [
    st.getPropertyValue("--amber").trim(),
    st.getPropertyValue("--accent").trim(),
    "#ffffff", "#ff8fab", "#5fe0b0",
  ];
  for (let i = 0; i < n; i++) {
    const d = document.createElement("i");
    d.className = "cf";
    d.style.cssText = `left:${x}px;top:${y}px;background:${cs[i % cs.length]}`;
    document.body.appendChild(d);
    const a = Math.random() * Math.PI * 2;
    const v = 80 + Math.random() * 180;
    d.animate(
      [
        { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v + 160}px) rotate(${Math.random() * 720}deg)`,
          opacity: 0,
        },
      ],
      { duration: 900 + Math.random() * 700, easing: "cubic-bezier(.2,.7,.3,1)" }
    ).onfinish = () => d.remove();
  }
}

export function bumpCartBadge() {
  const c = document.getElementById("cnt");
  if (!c) return;
  c.classList.remove("bump");
  void c.offsetWidth;
  c.classList.add("bump");
}
