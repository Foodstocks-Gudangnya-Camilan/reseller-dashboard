import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.join(process.cwd()),
  },
  allowedDevOrigins: ["100.111.143.20"],
};

export default nextConfig;
