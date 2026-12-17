/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: '2mb' }
  },
  async rewrites() {
    return [
      { source: '/prototype', destination: '/prototype/index.html' },
      { source: '/prototype/', destination: '/prototype/index.html' }
    ];
  }
};

export default nextConfig;
