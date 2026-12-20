"use client";

import { useEffect } from "react";

import { CONTACT_EMAIL, GITHUB_ISSUES_URL, GITHUB_SECURITY_URL, GITHUB_URL, NPM_URL } from "@/lib/site";

/**
 * WebMCP: expose a few read-only tools to in-browser agents.
 *
 * The API is still settling, so this registers on whichever surface the
 * browser has and does nothing when neither exists:
 *   - `navigator.modelContext.registerTool({ name, description, inputSchema, execute })`
 *   - `window.toolManager.registerTool({ name, naturalLanguageProperties, execute }, { signal })`
 *
 * Every tool is same-origin and read-only. They reuse the site's Markdown
 * representation (`Accept: text/markdown`), so an agent gets the same text it
 * would get over plain HTTP.
 */

type ToolResult = { content: { type: "text"; text: string }[] };

type JsonSchema = Record<string, unknown>;

type Tool = {
  name: string;
  description: string;
  inputSchema: JsonSchema;
  execute: (input: Record<string, unknown>) => Promise<ToolResult>;
};

type ModelContextApi = {
  registerTool: (tool: Tool, options?: { signal?: AbortSignal }) => unknown;
  unregisterTool?: (name: string) => unknown;
};

type ToolManagerApi = {
  registerTool: (
    tool: {
      name: string;
      naturalLanguageProperties: { description: string; inputSchema: JsonSchema };
      execute: Tool["execute"];
    },
    options?: { signal?: AbortSignal }
  ) => unknown;
};

const MAX_CHARS = 100_000;
/** Same-origin site paths only: letters, digits, "-" and "/". No query, no scheme, no "..". */
const PATH_RE = /^\/[A-Za-z0-9\-/]{0,200}$/;
const SLUG_RE = /^[a-z0-9-]{1,64}$/;

function text(value: string): ToolResult {
  return { content: [{ type: "text", text: value }] };
}

async function fetchMarkdown(path: string): Promise<ToolResult> {
  if (!PATH_RE.test(path) || path.includes("//")) {
    throw new Error("path must be a site path such as /stacks or /rules");
  }
  const res = await fetch(path, { headers: { Accept: "text/markdown" }, credentials: "omit" });
  if (!res.ok) throw new Error(`Request for ${path} failed with HTTP ${res.status}`);
  const body = await res.text();
  return text(body.length > MAX_CHARS ? `${body.slice(0, MAX_CHARS)}\n\n[truncated]` : body);
}

const TOOLS: Tool[] = [
  {
    name: "list_stacks",
    description:
      "List the technology stacks Aigent.ly has security guardrails for (Next.js, Express, FastAPI, Django and more), as Markdown.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => fetchMarkdown("/stacks"),
  },
  {
    name: "get_stack",
    description:
      "Get the security posture, top risks and rule coverage for one stack, as Markdown. Use a slug from list_stacks, for example 'nextjs'.",
    inputSchema: {
      type: "object",
      properties: {
        slug: { type: "string", description: "Stack slug, for example 'nextjs' or 'fastapi'." },
      },
      required: ["slug"],
      additionalProperties: false,
    },
    execute: async (input) => {
      const slug = String(input.slug ?? "");
      if (!SLUG_RE.test(slug)) throw new Error("slug must be lowercase letters, digits and dashes");
      return fetchMarkdown(`/stacks/${slug}`);
    },
  },
  {
    name: "get_page",
    description:
      "Read any public Aigent.ly page as Markdown, for example /about, /rules, /threats, /composer or /learn.",
    inputSchema: {
      type: "object",
      properties: {
        path: { type: "string", description: "Site path starting with '/', for example '/rules'." },
      },
      required: ["path"],
      additionalProperties: false,
    },
    execute: (input) => fetchMarkdown(String(input.path ?? "")),
  },
  {
    name: "get_contact",
    description: "How to contact the Aigent.ly project and where to report bugs or security issues.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: async () =>
      text(
        [
          `Email: ${CONTACT_EMAIL}`,
          `Bugs and feature requests: ${GITHUB_ISSUES_URL}`,
          `Security vulnerabilities (report privately): ${GITHUB_SECURITY_URL}`,
          `Source code: ${GITHUB_URL}`,
          `MCP server package: ${NPM_URL}`,
        ].join("\n")
      ),
  },
];

/** True when `value` exposes a callable `registerTool`. Says nothing about its exact signature. */
function hasRegisterTool(value: unknown): value is { registerTool: unknown } {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { registerTool?: unknown }).registerTool === "function"
  );
}

export function WebMcpTools() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const registered: string[] = [];

    const rawModelContext: unknown = (navigator as unknown as { modelContext?: unknown }).modelContext;
    const rawToolManager: unknown = (window as unknown as { toolManager?: unknown }).toolManager;

    // Prefer `navigator.modelContext` (Chrome preview); fall back to the spec draft's `toolManager`.
    const modelContext = hasRegisterTool(rawModelContext) ? (rawModelContext as ModelContextApi) : null;
    const toolManager = hasRegisterTool(rawToolManager) ? (rawToolManager as ToolManagerApi) : null;

    for (const tool of TOOLS) {
      try {
        if (modelContext) {
          modelContext.registerTool(tool, { signal });
          registered.push(tool.name);
        } else if (toolManager) {
          toolManager.registerTool(
            {
              name: tool.name,
              naturalLanguageProperties: { description: tool.description, inputSchema: tool.inputSchema },
              execute: tool.execute,
            },
            { signal }
          );
          registered.push(tool.name);
        }
      } catch {
        // A browser without WebMCP, or a duplicate registration (React Strict Mode
        // re-runs effects in development). Tools are optional, so never surface this.
      }
    }

    return () => {
      controller.abort();
      if (modelContext && typeof modelContext.unregisterTool === "function") {
        for (const name of registered) {
          try {
            modelContext.unregisterTool(name);
          } catch {
            // Already unregistered by the abort signal.
          }
        }
      }
    };
  }, []);

  return null;
}
