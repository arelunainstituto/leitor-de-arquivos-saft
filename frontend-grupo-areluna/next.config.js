/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: __dirname,
  },
  // Disable strict mode to prevent double rendering in development
  reactStrictMode: false,
  // Handle potential path issues
  trailingSlash: false,
  // Ensure proper asset handling
  assetPrefix: '',
  // Internacionalização - Padrões de Portugal
  i18n: {
    locales: ['pt-PT'],
    defaultLocale: 'pt-PT',
    localeDetection: false,
  },
  // Configure webpack for better error handling
  webpack: (config, { dev, isServer }) => {
    if (dev && !isServer) {
      config.devtool = 'eval-source-map'
    }
    return config
  },
}

module.exports = nextConfig