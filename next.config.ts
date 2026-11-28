import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Daily content JSON files are read on the server at request time.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};

export default nextConfig;
