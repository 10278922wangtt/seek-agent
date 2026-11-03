import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The dev debug channel waits for the HMR socket before hydration finishes.
  // A phone preview often cannot complete that socket, which leaves the page
  // stuck on the server shell. The app itself does not need the channel.
  experimental: {
    reactDebugChannel: false,
  },
  // The dev server is bound to 0.0.0.0, so a browser on 127.0.0.1 is treated
  // as another origin and the HMR socket is refused.
  allowedDevOrigins: ["127.0.0.1"],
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
