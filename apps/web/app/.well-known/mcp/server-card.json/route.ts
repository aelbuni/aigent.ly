import {
  absoluteUrl,
  GITHUB_URL,
  MCP_PROTOCOL_VERSION,
  MCP_SERVER_VERSION,
  NPM_PACKAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
} from "@/lib/site";

/**
 * /.well-known/mcp/server-card.json — MCP Server Card (SEP-1649).
 *
 * The card spec is still being revised, so this follows the draft's shape
 * (`serverInfo`, `transport`, `capabilities`) and also repeats `name` and
 * `version` at the top level, as the MCP registry's server.json does.
 *
 * Aigent.ly does not host a remote MCP endpoint. The server is the npm package
 * below, run locally over stdio, so `remotes` is an explicit empty list and no
 * endpoint URL is advertised. Do not add one unless a real endpoint exists.
 * Scanners that still require an endpoint URL will keep flagging this card
 * until a streamable-HTTP server is actually deployed.
 *
 * Spec status (checked December 2026): SEP-1649 was carried forward as SEP-2127
 * (Final). The final Server Card describes remote servers only (`remotes[].url`),
 * leaves out tools and capabilities, and is found through an AI Catalog or at
 * `<streamable-http-url>/server-card`, not under this path. This card keeps the
 * earlier draft shape for clients that still read it. If a remote endpoint is
 * ever published, add a SEP-2127 card for it rather than extending this one.
 */
export const dynamic = "force-static";

/**
 * Mirrors `tools/list` of the published @aigently/mcp-server (aigently-catalog
 * repo). Update together with the package when tools change.
 */
const TOOLS = [
  {
    name: "detect_project_stack",
    description:
      "Detect the technology stack from project file paths and return a ready-to-use compose_guardrail call.",
  },
  {
    name: "get_security_context",
    description:
      "Inject real CVE threat data and security rules into the AI context for the current coding task.",
  },
  {
    name: "compose_guardrail",
    description: "Generate a complete, IDE-ready security guardrail file for a tech stack.",
  },
  {
    name: "list_stacks",
    description: "List all supported technology stacks with slug, name, ecosystem and catalog status.",
  },
  {
    name: "get_rule",
    description: "Get the full security rule content for a given rule slug.",
  },
  {
    name: "search_threats",
    description: "Search the CVE and advisory catalog with optional filters, sorted by severity.",
  },
  {
    name: "get_threat",
    description: "Get full details for a single CVE, including AI-generated guardrail patterns.",
  },
  {
    name: "list_layers",
    description: "List the security protection layer taxonomy (informational).",
  },
  {
    name: "get_manifest",
    description: "Get catalog metadata: version, last updated timestamp and counts.",
  },
] as const;

export function GET() {
  const card = {
    version: "1.0",
    protocolVersion: MCP_PROTOCOL_VERSION,
    name: NPM_PACKAGE,
    title: `${SITE_NAME} Security Guardrails`,
    description: SITE_DESCRIPTION,
    serverInfo: {
      name: NPM_PACKAGE,
      title: `${SITE_NAME} Security Guardrails`,
      version: MCP_SERVER_VERSION,
    },
    iconUrl: absoluteUrl("/android-chrome-192.png"),
    websiteUrl: absoluteUrl("/"),
    documentationUrl: `${GITHUB_URL}/tree/main/packages/mcp-server#readme`,
    repository: { url: GITHUB_URL, source: "github" },
    transport: { type: "stdio" },
    remotes: [],
    packages: [
      {
        registryType: "npm",
        identifier: NPM_PACKAGE,
        version: MCP_SERVER_VERSION,
        runtimeHint: "npx",
        transport: { type: "stdio" },
        environmentVariables: [
          {
            name: "AIGENTLY_TARGET_IDE",
            description:
              "IDE the generated guardrail file is written for, for example cursor.",
            isRequired: false,
          },
        ],
      },
    ],
    capabilities: { tools: {} },
    tools: TOOLS,
    authentication: { required: false, schemes: [] },
  };

  return new Response(JSON.stringify(card, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
