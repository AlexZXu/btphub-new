import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The browser tests build into their own folder, so they can run next to `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // The badge sits on top of the portal menu. Errors still show without it.
  devIndicators: false,
  serverExternalPackages: ["mongoose", "mongodb-memory-server"],
  async redirects() {
    // Original Vue app URLs kept working.
    return [
      { source: "/see-neighborhoods", destination: "/neighborhoods", permanent: false },
      { source: "/create/type", destination: "/signup", permanent: false },
      { source: "/create/:role/:step", destination: "/signup?role=:role", permanent: false },
    ];
  },
};

export default nextConfig;
