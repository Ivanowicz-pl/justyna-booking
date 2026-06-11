import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Rezerwacje Justyny",
    short_name: "Justyna",
    description: "Mobilna rezerwacja wizyt u Justyny.",
    start_url: "/booking",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf7f4",
    theme_color: "#3a2f2b",
    categories: ["beauty", "lifestyle", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
