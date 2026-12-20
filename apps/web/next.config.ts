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

  /**
   * Content negotiation for agents: a page URL requested with
   * `Accept: text/markdown` is served by app/md/[[...path]]/route.ts. Browsers
   * never send that Accept value, so they keep getting HTML.
   *
   * Excluded from the rewrite: /md itself (no loop), /_next, /api, /admin and
   * any path containing a dot (sitemap.xml, robots.txt, llms.txt, .well-known/*,
   * favicons), so agents that send the header on every request still reach them.
   */
  async rewrites() {
    const wantsMarkdown = [
      { type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" },
    ];
    return {
      beforeFiles: [
        { source: "/", has: wantsMarkdown, destination: "/md" },
        {
          source: "/:path((?!md(?:/|$)|_next(?:/|$)|api(?:/|$)|admin(?:/|$)|.*\\.).+)",
          has: wantsMarkdown,
          destination: "/md/:path",
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  /** The same URL now has two representations, so caches must key on Accept. */
  async headers() {
    return [{ source: "/:path*", headers: [{ key: "Vary", value: "Accept" }] }];
  },
};

export default nextConfig;
