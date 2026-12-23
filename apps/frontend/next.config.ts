import path from 'node:path';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  reactStrictMode: true,
  output: 'standalone', // required by the Docker image (node apps/frontend/server.js)
  outputFileTracingRoot: path.join(__dirname, '../..'), // the monorepo root, so the standalone output keeps the workspace layout
  env: {
    CLIENT_URL: 'http://localhost:3000',
    SITE_URL: 'https://www.onma.me', // This only for developement mode to read images
    SERVER_URL: process.env.SERVER_URL,
    SERVER_API_BASE: process.env.SERVER_API_BASE,
  },
  experimental: {
    optimizePackageImports: ['@chakra-ui/react'],
  },
  productionBrowserSourceMaps: false,
  async rewrites() {
    return [
      {
        source: '/img/:path*',
        destination: `${process.env.SERVER_URL}/img/:path*`,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/manga/:slug',
        destination: '/manga/:slug/sub/chapters#chapter-info',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '8500',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.onma.me',
        port: '',
        pathname: '/**',
      },
      {
        // google users
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
      {
        // X users
        protocol: 'https',
        hostname: 'pbs.twimg.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
};

export default nextConfig;
