import type { NextConfig } from "next";

/** Nest API origin; browser calls `/api/graphql`, Next rewrites to `${apiUrl}/api/graphql`. */
const apiUrl = process.env.API_URL ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_API_URL: process.env.API_URL ?? "http://localhost:3001",
  },
  output: "standalone",
  transpilePackages: ["@acme/contracts"],
  experimental: {
    proxyClientMaxBodySize: "100mb",
    proxyTimeout: 120_000,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
      fallback: [
        {
          source: "/api/:path*",
          destination: `${apiUrl}/api/:path*`,
        },
      ],
    };
  },
};

export default nextConfig;
