import type { NextConfig } from "next";

// Vercel previews act as staging. Block indexing on every response there,
// including files and API routes that can't carry a robots meta tag.
const isPreview = !!process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

// Addresses from the old site, which used .html files.
const oldUrls = [
  ["/index.html", "/"],
  ["/js-api-app", "/blog/playlist-manager-vanilla-js-tailwind"],
  ["/manual-testing", "/blog/manual-testing-low-code-no-code"],
  ["/organizing-react", "/blog/organizing-react"],
  ["/uol-itpi-project", "https://github.danlabrador.com/uol-itpi-project/"],
].flatMap(([source, destination]) =>
  source.endsWith(".html")
    ? [{ source, destination, permanent: true }]
    : [source, `${source}.html`].map((s) => ({ source: s, destination, permanent: true })),
);

const nextConfig: NextConfig = {
  async redirects() {
    return oldUrls;
  },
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
