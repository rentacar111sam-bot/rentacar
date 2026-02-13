/** @type {import('next').NextConfig} */
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: true, // PWA'ni disable qilish - cache muammosi uchun
  runtimeCaching: []
})

const nextConfig = {
  output: 'export',
  images: {
    domains: ['localhost', 'images.unsplash.com'],
    unoptimized: true,
    formats: ['image/avif', 'image/webp'],
  },
  swcMinify: true,
  compress: true,
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
}

module.exports = withPWA(nextConfig)