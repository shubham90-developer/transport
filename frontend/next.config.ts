import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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

  images: {
    remotePatterns: [
      {
        protocol: "https",
        // replace with the domain your logo and images come from
        hostname: "res.cloudinary.com",
      },
    ],
  },

  async redirects() {
    return [
      {
        // old industry details URLs go to the listing page
        source: "/industries/:title/:id",
        destination: "/industries",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
