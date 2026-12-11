import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Z-Expert Clothing - Much Better Forever",
    short_name: "Z-Expert",
    description:
      "Quality everyday clothing for men, women and kids. Order on WhatsApp — Much Better Forever.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#f5f7fc",
    theme_color: "#07143f",
    categories: ["shopping", "lifestyle", "fashion"],
    lang: "en",
    scope: "/",
    prefer_related_applications: false,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    screenshots: [
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        form_factor: "narrow",
        label: "Z-Expert Clothing Store",
      },
    ],
    shortcuts: [
      {
        name: "Shop Men's Collection",
        short_name: "Men",
        url: "/#shop",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
      {
        name: "Shop Women's Collection",
        short_name: "Women",
        url: "/#shop",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
      {
        name: "Track Order",
        short_name: "Track",
        url: "/#track",
        icons: [{ src: "/icon.svg", sizes: "any" }],
      },
    ],
  };
}
