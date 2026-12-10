import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@vanguard-camp/domain',
    '@vanguard-camp/application',
    '@vanguard-camp/infra',
  ],
  serverExternalPackages: ['sharp'],
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb',
    },
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
