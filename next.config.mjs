import { readFileSync } from "node:fs";

// Product addresses from the old shop, so links and search results keep working
const legacy = JSON.parse(readFileSync(new URL("./src/data/legacyRedirects.json", import.meta.url), "utf8"));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  async redirects() {
    // Old shop's category and info pages have no direct match: send them to the shop
    const oldPages = ["/butun-urunler", "/cok-satanlar", "/nakkas-el-oymasi-tasli", "/erkek-urunlerimiz",
      "/kadin-urunlerimiz", "/hakkimizda", "/sss"];
    return [
      // Türkçe adres öneksiz; /tr adresi ana Türkçe adrese yönlendirilir
      { source: "/tr", destination: "/", permanent: true },
      { source: "/tr/:path*", destination: "/:path*", permanent: true },
      ...legacy.map(({ source, id }) => ({ source, destination: `/product/${id}`, permanent: true })),
      ...oldPages.map((source) => ({ source, destination: "/", permanent: true })),
    ];
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.myikas.com',
      },
      {
        protocol: 'https',
        hostname: 'i.etsystatic.com',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
