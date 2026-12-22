import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bayān Lab — Classical Arabic Root, Iʿrāb & Manṭiq Lab",
    short_name: "Bayān Lab",
    description:
      "Offline-first classical Arabic study studio for roots, Form I–X ṣarf, iʿrāb parsing, manṭiq structure, and SM-2 drills.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8f4ec",
    theme_color: "#1c4e46",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
