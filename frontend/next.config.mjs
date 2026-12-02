/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,

  // Used when you build on your PC (Turbopack). Needed for Tailwind v4 locally.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  images: {
    // The old Hostinger server can't load the native image optimizer (sharp),
    // so images are served as-is.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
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
