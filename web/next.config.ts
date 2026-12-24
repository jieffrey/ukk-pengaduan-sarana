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
  async rewrites() {
    return {
      // Yang membawa cookie login tidak melihat landing. /beranda memeriksa cookie-nya, lalu
      // mengarahkan ke halaman sesuai role.
      beforeFiles: [
        { source: "/", has: [{ type: "cookie", key: "token" }], destination: "/beranda" },
      ],
      // Browser cukup memanggil /api/v1 di origin yang sama, jadi tidak perlu CORS.
      afterFiles: [{ source: "/api/v1/:path*", destination: `${backendOrigin}/api/v1/:path*` }],
    };
  },
};

export default nextConfig;
