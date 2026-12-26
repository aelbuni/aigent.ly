import {
  absoluteUrl,
  CONTACT_EMAIL,
  CONTACT_TELEPHONE,
  GITHUB_URL,
  LICENSE_URL,
  MCP_SERVER_VERSION,
  NPM_URL,
  POSTAL_ADDRESS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TITLE,
  SITE_URL,
  X_URL,
} from "@/lib/site";

/** Stable @id values so nodes can reference each other across pages. */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const SOFTWARE_ID = `${SITE_URL}/#software`;

type JsonLdNode = Record<string, unknown>;

export function graph(...nodes: JsonLdNode[]): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes };
}

/** schema.org PostalAddress from whichever address fields are set, or null if none are. */
function postalAddressNode(): JsonLdNode | null {
  const fields = Object.entries(POSTAL_ADDRESS)
    .map(([key, value]) => [key, value?.trim()] as const)
    .filter(([, value]) => value);
  return fields.length ? { "@type": "PostalAddress", ...Object.fromEntries(fields) } : null;
}

/**
 * Who we are. Contact details here are what agents read without scraping the page.
 * `telephone` and `address` appear only when set in lib/site.ts, never as placeholders.
 */
export function organizationNode(): JsonLdNode {
  const telephone = CONTACT_TELEPHONE.trim();
  const address = postalAddressNode();
  return {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl("/android-chrome-512.png"),
      width: 512,
      height: 512,
    },
    email: CONTACT_EMAIL,
    ...(telephone ? { telephone } : {}),
    ...(address ? { address } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: CONTACT_EMAIL,
        ...(telephone ? { telephone } : {}),
        url: absoluteUrl("/contact"),
        availableLanguage: "en",
      },
    ],
    // Only profiles that exist. Agents use these to confirm the entity.
    sameAs: [GITHUB_URL, NPM_URL, X_URL],
  };
}

export function webSiteNode(): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en",
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** The product: the free MCP server that delivers the guardrails. */
export function softwareApplicationNode(): JsonLdNode {
  return {
    "@type": "SoftwareApplication",
    "@id": SOFTWARE_ID,
    name: "Aigent.ly MCP Server",
    description:
      "Free, open-source MCP server that injects live CVE-backed security guardrails into Claude Code, Cline, Cursor, GitHub Copilot and Windsurf.",
    url: SITE_URL,
    applicationCategory: "SecurityApplication",
    operatingSystem: "Any (Node.js 18 or later)",
    softwareVersion: MCP_SERVER_VERSION,
    license: LICENSE_URL,
    isAccessibleForFree: true,
    downloadUrl: NPM_URL,
    installUrl: NPM_URL,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

export function webPageNode(opts: {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage";
}): JsonLdNode {
  const url = absoluteUrl(opts.path);
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORGANIZATION_ID },
  };
}

export function breadcrumbNode(items: { name: string; path: string }[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

/** Sitewide nodes, emitted by the marketing layout so every page identifies the publisher. */
export function siteGraph(): JsonLdNode {
  return graph(organizationNode(), webSiteNode());
}

export const HOME_TITLE = SITE_TITLE;
