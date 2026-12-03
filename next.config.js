/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: __dirname,
  images: {
    unoptimized: true
  },
  trailingSlash: true
}

module.exports = nextConfig
