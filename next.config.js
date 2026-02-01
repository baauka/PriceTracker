/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    // Fix for date-fns locale imports
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
  // Disable static optimization for pages that use dynamic imports
  experimental: {
    optimizePackageImports: ['date-fns'],
  },
}

module.exports = nextConfig

