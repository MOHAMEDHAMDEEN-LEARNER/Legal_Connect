import path from 'path';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Limit Turbopack's workspace root to the project directory so it
  // doesn't traverse parent directories (avoids macOS permission errors).
  turbopack: {
    root: path.resolve(__dirname)
  }
};

export default nextConfig;
