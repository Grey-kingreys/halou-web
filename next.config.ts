import type { NextConfig } from "next";
import { FORM_BODY_LIMIT } from "./src/config/media";

const nextConfig: NextConfig = {
  /* config options here */
  output: "standalone",
  experimental: {
    agentFeedback: true,
    // Forms carry an image or an audio file, far above the default limit (1 MB).
    serverActions: { bodySizeLimit: FORM_BODY_LIMIT },
    // The proxy buffers request bodies: without this its default (10 MB) cuts the forms.
    proxyClientMaxBodySize: FORM_BODY_LIMIT,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Images and audio of the missions are served by the API: show them from
  // the same address as the platform, so the browser needs no other origin.
  async rewrites() {
    const apiBaseUrl = process.env.API_BASE_URL;
    if (!apiBaseUrl) return [];
    return [{ source: "/media/:path*", destination: `${apiBaseUrl}/media/:path*` }];
  },
  // The "Export" page became "Données": keep the old address working for bookmarks.
  async redirects() {
    return [{ source: "/admin/export", destination: "/admin/donnees", permanent: true }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
