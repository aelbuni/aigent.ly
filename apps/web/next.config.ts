import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

const webAppDir = path.dirname(fileURLToPath(import.meta.url));
const monorepoRoot = path.join(webAppDir, "../../");

/**
 * Pages that have a Markdown representation. Keep this list in step with the
 * router in lib/markdown-pages.ts (`renderMarkdown`): a page missing here keeps
 * answering HTML, a page listed here but unknown there would answer a Markdown 404.
 * Pages without one (/demo/*, /rules/new, /submit-stack/success, ...) are deliberately absent.
 */
const MARKDOWN_PAGES = [
  "/",
  "/stacks",
  "/stacks/:slug",
  // `new` is the rule-submission form, not a rule.
  "/rules",
  "/rules/:slug((?!new$)[^/]+)",
  "/threats",
  "/about",
  "/contact",
  "/terms",
  "/privacy",
  "/composer",
  "/explore",
  "/learn",
  "/news",
  "/work-with-us",
  "/contributing",
  "/submit-stack",
] as const;

/** `/stacks/:slug` -> `/md/stacks/:slug`; the constraint on a param belongs to the source only. */
function markdownDestination(source: string): string {
  return source === "/" ? "/md" : `/md${source.replace(/\(.*\)$/, "")}`;
}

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

  /**
   * Content negotiation for agents: a listed page requested with
   * `Accept: text/markdown` is answered by app/md/[[...path]]/route.ts. Browsers
   * never send that Accept value, so they keep getting HTML. Everything else
   * (assets, /api, /admin, sitemap.xml, robots.txt, llms.txt, .well-known/*) is
   * untouched because it is not in MARKDOWN_PAGES.
   */
  async rewrites() {
    const wantsMarkdown = [
      { type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" },
    ];
    return {
      beforeFiles: MARKDOWN_PAGES.map((source) => ({
        source,
        has: wantsMarkdown,
        destination: markdownDestination(source),
      })),
      afterFiles: [],
      fallback: [],
    };
  },

  // No `headers()` entry for `Vary: Accept`: Next 16 drops a config-set Vary on page
  // responses. The Markdown responses carry it (set in app/md/[[...path]]/route.ts).
  // A shared cache in front of this app must therefore be told to key on Accept itself.
};

export default nextConfig;
