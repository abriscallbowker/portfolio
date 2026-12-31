import type { NextConfig } from "next";

const development = process.env.NODE_ENV === "development";
const policy = [
  "default-src 'self'",
  // Static Next.js pages include inline hydration scripts and Motion styles.
  `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(development ? ["connect-src 'self' ws: wss:"] : ["upgrade-insecure-requests"]),
].join("; ");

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
      source: "/:path*",
      headers: [
        {key: "Content-Security-Policy", value: policy},
        {key: "X-Content-Type-Options", value: "nosniff"},
        {key: "Referrer-Policy", value: "strict-origin-when-cross-origin"},
        {key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()"},
      ],
    }, {
      source: "/videos/:slug/:name.:hash([a-f0-9]{12}).mp4",
      headers: [{key: "Cache-Control", value: "public, max-age=31536000, immutable"}],
    }];
  },
  async redirects() {
    return [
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
