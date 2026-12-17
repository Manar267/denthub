/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: '2mb' }
  },
  async redirects() {
    // The prototype is plain static HTML with its own relative-free asset paths.
    // Send the bare path to the index file so the document has a real base directory.
    return [{ source: '/prototype', destination: '/prototype/index.html', permanent: true }];
  },
  async rewrites() {
    return [{ source: '/prototype/', destination: '/prototype/index.html' }];
  }
};

export default nextConfig;
