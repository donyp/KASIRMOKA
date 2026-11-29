/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 's3.ap-southeast-1.amazonaws.com', 'kasir-web-uploads.s3.ap-southeast-1.amazonaws.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.s3.ap-southeast-1.amazonaws.com',
        pathname: '/kasir-web-uploads/**',
      },
    ],
  },
  experimental: {
    serverActions: true,
  },
}

module.exports = nextConfig
