import { absoluteUrl, CONTENT_SIGNAL, SITE_NAME } from "@/lib/site";

/**
 * /robots.txt
 *
 * A route handler instead of `app/robots.ts` because the metadata API cannot
 * emit the `Content-Signal` directive (https://contentsignals.org).
 */
export const dynamic = "force-static";

export function GET() {
  const body = [
    `# ${SITE_NAME} — public pages are open to search engines and AI agents.`,
    "# A plain-language summary lives at /llms.txt. Send `Accept: text/markdown` to any page for Markdown.",
    "",
    "User-agent: *",
    `Content-Signal: ${CONTENT_SIGNAL}`,
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /api/",
    "",
    `Sitemap: ${absoluteUrl("/sitemap.xml")}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
