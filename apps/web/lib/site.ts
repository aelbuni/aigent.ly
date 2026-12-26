/**
 * Single source of truth for public site facts.
 *
 * Used by robots.txt, sitemap.xml, llms.txt, the MCP server card, JSON-LD and
 * the Markdown representation. Change a value here and every agent-facing
 * surface follows.
 */

export const SITE_URL = "https://aigent.ly";
export const SITE_NAME = "Aigent.ly";
export const SITE_TAGLINE = "Vulnerability Prevention for AI-Generated Code";
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;

export const SITE_DESCRIPTION =
  "Open-source vulnerability prevention layer for AI-generated code. Daily CVE updates from NVD, GHSA, CISA KEV, OSV, npm Audit, and EPSS — injected directly into Cursor, Claude Code, Windsurf, and Copilot.";

/** Public contact address (also shown on /work-with-us). */
export const CONTACT_EMAIL = "hello@aigent.ly";

/**
 * Public telephone number for the Organization JSON-LD node, international
 * format (for example "+15551234567"). Empty means "not published": the field
 * is left out. Never put a placeholder here, it would be served as real.
 */
export const CONTACT_TELEPHONE: string = "";

export type PostalAddressFields = {
  streetAddress?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  /** ISO 3166-1 alpha-2, for example "US". */
  addressCountry?: string;
};

/**
 * Public postal address for the Organization JSON-LD node. Any subset is
 * fine (for example only country and city); empty means "not published".
 * Only fill in what you are happy to make public.
 */
export const POSTAL_ADDRESS: PostalAddressFields = {};

/** Public profiles. Only list profiles that actually exist: these feed `sameAs`. */
export const GITHUB_URL = "https://github.com/aelbuni/aigently-catalog";
export const GITHUB_SECURITY_URL = `${GITHUB_URL}/blob/main/SECURITY.md`;
export const GITHUB_ISSUES_URL = `${GITHUB_URL}/issues/new`;
export const NPM_PACKAGE = "@aigently/mcp-server";
export const NPM_URL = "https://www.npmjs.com/package/@aigently/mcp-server";
/** Handle declared in the root layout's Twitter card metadata. */
export const X_URL = "https://x.com/aigently";

/**
 * Version of the published npm package, advertised in the MCP server card.
 * The package is released from the aigently-catalog repo, so this is a manual
 * sync point: bump it when a new @aigently/mcp-server is published.
 */
export const MCP_SERVER_VERSION = "0.2.4";
export const MCP_PROTOCOL_VERSION = "2025-06-18";

export const LICENSE_NAME = "Apache-2.0";
export const LICENSE_URL = "https://www.apache.org/licenses/LICENSE-2.0";

/**
 * How automated agents may use this content (https://contentsignals.org).
 * search: index it · ai-input: use it as live context for answers · ai-train: train models on it.
 */
export const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";

/** Date the Terms and Privacy pages were last reviewed (ISO). */
export const LEGAL_LAST_UPDATED = "2026-12-20";

/** Absolute URL for a site path. Always built from SITE_URL, never from request headers. */
export function absoluteUrl(path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? SITE_URL : `${SITE_URL}${clean}`;
}

/** `alternates` block for Next metadata: canonical URL for the given path. */
export function canonicalFor(path: string) {
  return { canonical: absoluteUrl(path) };
}
