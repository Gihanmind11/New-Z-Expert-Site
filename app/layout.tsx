import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Z-Expert Clothing | Wear Your Confidence",
  description:
    "Discover everyday clothing at Z-Expert Clothing. Shop men, women and kids collections with easy WhatsApp ordering across Sri Lanka.",
  openGraph: {
    title: "Z-Expert Clothing | Much Better Forever",
    description: "Quality everyday clothing for men, women and kids. Order on WhatsApp.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07143f",
};

const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("zx-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;
const LD_JSON = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ClothingStore",
  name: "Z-Expert Clothing",
  slogan: "Much Better Forever",
  areaServed: "LK",
  currenciesAccepted: "LKR",
  paymentAccepted: "Cash on delivery, Bank transfer",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: LD_JSON }} />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
