/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets pages cache Notion reads with "use cache" until the reload link clears them
  cacheComponents: true,
  partialPrefetching: true,
  // Import SVG files as React components
  turbopack: {
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/media/**" }],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "chat.alialkindi.dev",
        pathname: "/ali-avatar.jpeg",
      },
    ],
  },
};

module.exports = nextConfig;
