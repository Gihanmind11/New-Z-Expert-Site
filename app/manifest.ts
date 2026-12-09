import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Z-Expert Clothing",
    short_name: "Z-Expert",
    description:
      "Quality everyday clothing for men, women and kids. Order on WhatsApp — Much Better Forever.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f7fc",
    theme_color: "#07143f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
