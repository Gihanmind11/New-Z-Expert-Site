import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Enable experimental features for better performance
  experimental: {
    // Optimize package imports to reduce bundle size
    optimizePackageImports: ["lucide-react", "sonner", "@radix-ui/react-accordion", "@radix-ui/react-dialog"],
  },
  // Enable strict mode for better development experience
  reactStrictMode: true,
  // Compress responses
  compress: true,
  // Generate ETags for caching
  generateEtags: true,
  // Power by header (security - hide framework)
  poweredByHeader: false,
};

export default nextConfig;
