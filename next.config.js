/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  swcMinify: true,
  compress: true, // keep gzip enabled for static assets
  // PWA 性能优化：减少初始 JavaScript 包大小
  experimental: {
    // Auto-split common UI libs to trim client bundle
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-dialog",
    ],
  },
  // 优化生产构建
  productionBrowserSourceMaps: false, // 减少构建产物大小
  eslint: {
    // Skip ESLint during production builds to avoid build-time failures
    ignoreDuringBuilds: true,
  },
  images: {
    // Add all external image hosts your app uses to avoid runtime image warnings
    // domains: ['api.builder.io', 'api.ok777.io'],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/(.*\\.(?:js|css|svg|png|jpg|jpeg|gif|webp|avif|ico|woff2?))",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
  // If you later need i18n with the App Router, reintroduce carefully.
  // i18n: {
  //   locales: ['en', 'es'],
  //   defaultLocale: 'en',
  // },
};

module.exports = nextConfig;
