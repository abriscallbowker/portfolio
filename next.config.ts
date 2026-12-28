import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 80],
    deviceSizes: [384, 480, 640, 750, 828, 1080, 1200, 1280, 1536, 1920],
    imageSizes: [24, 32, 48, 64, 96, 128, 256],
  },
  async headers() {
    return [{
      source: "/videos/:slug/:name.:hash([a-f0-9]{12}).mp4",
      headers: [{key: "Cache-Control", value: "public, max-age=31536000, immutable"}],
    }];
  },
  async redirects() {
    return [
      {source: "/about", destination: "/", permanent: true},
      {source: "/canvas", destination: "/", permanent: true},
      {source: "/archive", destination: "/writing", permanent: true},
      {source: "/work", destination: "/", permanent: true},
      {source: "/showcase", destination: "/", permanent: true},
      {source: "/gallery", destination: "/", permanent: true},
      {source: "/products", destination: "/", permanent: true},
    ];
  },
};

export default nextConfig;
