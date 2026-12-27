import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const backendUrl =
  process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "http://192.168.77.10:6040";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  typedRoutes: true,
  cacheComponents: true,
  images: {
    remotePatterns: [],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },
  },
  allowedDevOrigins: ['192.168.77.12'],
  async rewrites() {
    return [
      {
        source: "/ticketHub/:path*",
        destination: `${backendUrl}/ticketHub/:path*`,
      },
      {
        source: "/ticketHub",
        destination: `${backendUrl}/ticketHub`,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
