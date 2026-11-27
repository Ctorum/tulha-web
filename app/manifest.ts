import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tulha",
    short_name: "Tulha",
    description: "A despensa da casa, compartilhada pela família.",
    lang: "pt-BR",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f5f0",
    theme_color: "#2b4f9e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
