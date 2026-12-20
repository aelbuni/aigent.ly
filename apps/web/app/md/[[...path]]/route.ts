import { renderMarkdown } from "@/lib/markdown-pages";
import { absoluteUrl } from "@/lib/site";

/**
 * Markdown representation of the public pages.
 *
 * Clients never need to know this path: next.config.ts rewrites any page URL
 * requested with `Accept: text/markdown` to /md/<same path>. It also works when
 * requested directly, for example /md/stacks/nextjs.
 */
export const dynamic = "force-dynamic";

export async function GET(_request: Request, ctx: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await ctx.params;
  const { status, body } = await renderMarkdown(path);
  const canonical = absoluteUrl(path.length ? `/${path.join("/")}` : "/");

  return new Response(body, {
    status,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      // The HTML page is the canonical URL; this is another representation of it.
      Link: `<${canonical}>; rel="canonical"`,
      Vary: "Accept",
      "Cache-Control": status === 200 ? "public, max-age=300, s-maxage=900" : "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
