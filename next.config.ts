import type { NextConfig } from "next";

const imageApiUrl = process.env.IMAGE_API_URL
  ? new URL(process.env.IMAGE_API_URL)
  : null;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: imageApiUrl
      ? [
          {
            protocol: imageApiUrl.protocol === "https:" ? "https" : "http",
            hostname: imageApiUrl.hostname,
            pathname: "/**",
          },
        ]
      : [],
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
