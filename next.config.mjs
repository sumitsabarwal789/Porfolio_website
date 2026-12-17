/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is what the Docker image runs. Windows can't create the
  // pnpm symlinks it copies without Developer Mode, so local Windows builds skip it.
  output: process.platform === "win32" ? undefined : "standalone",
  experimental: {
    optimizePackageImports: ["@astryxdesign/core"],
  },
};

export default nextConfig;
