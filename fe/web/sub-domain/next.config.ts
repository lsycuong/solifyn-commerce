import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: [
    '*.localhost',
    '*.*.localhost',
  ],
};

export default withNextIntl(nextConfig);




