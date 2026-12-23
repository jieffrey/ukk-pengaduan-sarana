import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL;
if (!backendUrl) {
  throw new Error("Environment variable BACKEND_URL belum diisi");
}
const backendOrigin = new URL(backendUrl).origin;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Cegah next dev membuat AGENTS.md otomatis.
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Browser cukup memanggil /api/v1 di origin yang sama, jadi tidak perlu CORS.
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendOrigin}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
