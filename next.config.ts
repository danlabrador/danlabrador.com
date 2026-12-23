import type { NextConfig } from "next";

// Vercel previews act as staging. Block indexing on every response there,
// including files and API routes that can't carry a robots meta tag.
const isPreview = !!process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

const nextConfig: NextConfig = {
  async headers() {
    return isPreview
      ? [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }]
      : [];
  },
  experimental: {
    // Training uploads send a self-contained HTML file (fonts and icons
    // inlined) through a server action. The action caps it at 3 MB itself.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
