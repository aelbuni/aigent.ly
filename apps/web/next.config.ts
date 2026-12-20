import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const webAppDir = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(webAppDir, "../../");

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingRoot: monorepoRoot,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    root: monorepoRoot,
  },
  experimental: {
    // Run PostCSS (Tailwind) in worker threads instead of a pool of spawned child processes.
    // The Hostinger build panicked with "creating new process - node process exited before we
    // could connect to it" while compiling admin.css; this avoids spawning that process.
    turbopackPluginRuntimeStrategy: "workerThreads",
  },
};

export default nextConfig;
