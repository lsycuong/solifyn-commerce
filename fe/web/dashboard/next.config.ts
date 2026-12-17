import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: ['@fyntech/ui', 'solifyn'],

  async headers() {
    return [
      {
        // Allow /embed/* routes to be embedded as iframes from any origin.
        // This is intentional: the embed page is designed to be iframed by SDK consumers.
        source: '/embed/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors *",
          },
          {
            key: 'X-Frame-Options',
            value: 'ALLOWALL',
          },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);




