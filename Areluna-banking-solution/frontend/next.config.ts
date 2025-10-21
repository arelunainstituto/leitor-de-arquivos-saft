import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Define explicitamente a raiz para evitar warning em dev
    root: __dirname,
  },
};

export default nextConfig;
