import type { MetadataRoute } from "next";
import { LOGO_VERSION } from "@/components/brand/brand-svg";

// Web app manifest (served at /manifest.webmanifest). Icons are the v2 logo (with the "ur" badge); the browser tab uses the plain compass (app/icon.svg, app/favicon.ico).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "UrNextMove",
    short_name: "UrNextMove",
    description: "Colleges, courses, entrance exams, scholarships and internships for students across India.",
    start_url: "/",
    display: "standalone",
    theme_color: "#0f766e",
    background_color: "#fcfaf6",
    icons: [
      { src: `/brand/icon.svg${LOGO_VERSION}`, type: "image/svg+xml", sizes: "any", purpose: "any" },
      { src: `/brand/icon-192.png${LOGO_VERSION}`, type: "image/png", sizes: "192x192", purpose: "any" },
      { src: `/brand/icon-512.png${LOGO_VERSION}`, type: "image/png", sizes: "512x512", purpose: "any" },
      { src: `/brand/icon-maskable-512.png${LOGO_VERSION}`, type: "image/png", sizes: "512x512", purpose: "maskable" },
    ],
  };
}
