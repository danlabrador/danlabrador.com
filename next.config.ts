import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Training uploads send a self-contained HTML file (fonts and icons
    // inlined) through a server action. The action caps it at 3 MB itself.
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
