import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name}: daily CSS English practice`,
    short_name: SITE.name,
    description: "Daily current affairs, factbook challenge, précis and grammar practice for CSS aspirants.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f7f4",
    theme_color: "#0f5c4a",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
