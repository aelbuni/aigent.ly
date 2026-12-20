import { ABOUT_PAGE, CONTACT_PAGE, PRIVACY_PAGE, TERMS_PAGE } from "@/lib/company-content";
import {
  absoluteUrl,
  CONTACT_EMAIL,
  GITHUB_URL,
  LICENSE_NAME,
  NPM_PACKAGE,
  SITE_NAME,
} from "@/lib/site";

/**
 * /llms.txt — a Markdown map of the site for language models (https://llmstxt.org).
 * Static: it only references pages that always exist.
 */
export const dynamic = "force-static";

type Item = { title: string; path?: string; url?: string; note: string };

function line(item: Item): string {
  const href = item.url ?? absoluteUrl(item.path ?? "/");
  return `- [${item.title}](${href}): ${item.note}`;
}

const PRODUCT: Item[] = [
  {
    title: "Rule Composer",
    path: "/composer",
    note: "Generate a stack-matched security guardrail file for Claude Code, Cline, Cursor, GitHub Copilot or Windsurf.",
  },
  {
    title: "Stacks",
    path: "/stacks",
    note: "The technology stacks in the catalog and which of them have guardrails today, each with a security posture page at /stacks/{slug}.",
  },
  {
    title: "Rules directory",
    path: "/rules",
    note: "CVE-backed security rules, filterable by stack and rule type, each at /rules/{slug}.",
  },
  {
    title: "Threat feed",
    path: "/threats",
    note: "Vulnerabilities from NVD, GHSA, CISA KEV, OSV, npm Audit and EPSS, updated daily.",
  },
  {
    title: "Explore guardrails",
    path: "/explore",
    note: "Browse guardrails by rule type and stack, with coverage depth.",
  },
  {
    title: "Learn",
    path: "/learn",
    note: "Security guide on using LLMs in production defence and why rules need a system of record.",
  },
];

const COMPANY: Item[] = [
  { title: ABOUT_PAGE.title, path: ABOUT_PAGE.path, note: ABOUT_PAGE.description },
  { title: CONTACT_PAGE.title, path: CONTACT_PAGE.path, note: `Email ${CONTACT_EMAIL}, bug reports and security disclosures.` },
  {
    title: "Contribute",
    path: "/work-with-us",
    note: "Add a stack, sharpen CVE patterns or improve the MCP server.",
  },
  { title: TERMS_PAGE.title, path: TERMS_PAGE.path, note: TERMS_PAGE.description },
  { title: PRIVACY_PAGE.title, path: PRIVACY_PAGE.path, note: PRIVACY_PAGE.description },
];

const OPTIONAL: Item[] = [
  { title: "Source code on GitHub", url: GITHUB_URL, note: `Catalog, pipeline and MCP server, ${LICENSE_NAME}.` },
  { title: "Sitemap", path: "/sitemap.xml", note: "Every public page, including each stack and rule." },
  { title: "Security news", path: "/news", note: "Curated breach reports and vulnerability disclosures." },
  { title: "Propose a stack", path: "/submit-stack", note: "Suggest a new technology stack for the catalog." },
];

export function GET() {
  const body = [
    `# ${SITE_NAME}`,
    "",
    "> Free, open-source MCP server and catalog that injects live CVE-backed security guardrails into AI coding tools (Claude Code, Cline, Cursor, GitHub Copilot, Windsurf). The catalog is refreshed daily from NVD, GHSA, CISA KEV, OSV, npm Audit and EPSS.",
    "",
    `Install the MCP server with \`npx -y ${NPM_PACKAGE}\`. It runs locally, needs no API key or account, and sends no telemetry.`,
    "",
    "Every page can be read as Markdown: request it with the header `Accept: text/markdown`.",
    "",
    "## Product",
    "",
    ...PRODUCT.map(line),
    "",
    "## Company",
    "",
    ...COMPANY.map(line),
    "",
    "## Optional",
    "",
    ...OPTIONAL.map(line),
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
