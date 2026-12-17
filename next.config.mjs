/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is what the Docker image runs. Windows can't create the
  // pnpm symlinks it copies without Developer Mode, so local Windows builds skip it.
  output: process.platform === "win32" ? undefined : "standalone",
  experimental: {
    optimizePackageImports: ["@astryxdesign/core"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pbs.twimg.com" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "assets.aceternity.com" },
      { protocol: "https", hostname: "ichef.bbci.co.uk" },
      { protocol: "https", hostname: "cdn-icons-png.flaticon.com" },
    ],
  },
};

export default nextConfig;
