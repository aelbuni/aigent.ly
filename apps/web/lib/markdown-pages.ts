import {
  countDistinctThreatsOnLaunchStacks,
  getLastCatalogSyncFinishedAt,
  getRuleDetailFromDb,
  getStackOverviewFromDb,
  listLaunchStacksFromDb,
  listRulesDirectoryFromDb,
  listRulesPreviewForStackFromDb,
  listStacksFromDb,
  listThreatsPagedFromDb,
  listTopThreatsForHomepage,
} from "@/lib/catalog-from-db";
import { COMPANY_PAGES, type CompanyPage } from "@/lib/company-content";
import { HERO, MCP_SECTION, STAT_TILES, THREE_USPS } from "@/lib/home-marketing-content";
import { escapeLinkText, safeHref } from "@/lib/safe-href";
import { absoluteUrl, LEGAL_LAST_UPDATED, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { threatReferenceUrl, type ThreatLinkFields } from "@/lib/threat-links";

/**
 * Markdown representation of the public site, served when a client sends
 * `Accept: text/markdown` (see the rewrite in next.config.ts and
 * app/md/[[...path]]/route.ts). Each builder uses the same data as the HTML page.
 */

export type MarkdownResult = { status: 200 | 404 | 503; body: string };

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/;
const MAX_BODY_CHARS = 20_000;
const SEVERITY_RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3, info: 4 };

/** Interactive pages that have no data of their own: a pointer is the honest Markdown. */
const INTERACTIVE_PAGES: Record<string, { title: string; description: string }> = {
  "/composer": {
    title: "Rule Composer",
    description:
      "Generate a stack-matched security guardrail file for Claude Code, Cline, Cursor, GitHub Copilot, or Windsurf in under a minute. Free, no sign-up.",
  },
  "/explore": {
    title: "Explore Guardrails",
    description: "Browse and filter AI coding guardrails by rule type and stack, with coverage depth.",
  },
  "/learn": {
    title: "Learn",
    description: "Security guide: LLMs in production defence and why rules need a system of record.",
  },
  "/news": {
    title: "Security News",
    description:
      "Latest security threats, breach reports and vulnerability disclosures, curated for developers building AI-assisted applications.",
  },
  "/work-with-us": {
    title: "Contribute",
    description:
      "Help make AI-generated code safer: contribute a stack, sharpen CVE patterns, or improve the MCP server. The catalog is fully open source.",
  },
  "/contributing": {
    title: "Contributing",
    description: "How to contribute to the Aigent.ly catalog.",
  },
  "/submit-stack": {
    title: "Propose a stack",
    description: "Suggest a new technology stack for the catalog.",
  },
};

// ---------------------------------------------------------------- helpers

const oneLine = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
const label = (s: string | null | undefined) => escapeLinkText(oneLine(s));
const link = (text: string, path: string) => `[${label(text)}](${absoluteUrl(path)})`;

/** Site path to absolute URL, anything else through `safeHref`. Null means "do not link". */
const hrefFor = (target: string) => (target.startsWith("/") ? absoluteUrl(target) : safeHref(target));

/** `[name](url)` when the threat has a usable reference URL, otherwise the bare name. */
function threatName(t: ThreatLinkFields & { name: string }): string {
  const href = safeHref(threatReferenceUrl(t));
  return href ? `[${label(t.name)}](${href})` : label(t.name);
}
const clip = (s: string, max: number) => (s.length > max ? `${s.slice(0, max)}\n\n[truncated]` : s);
const source = (path: string) => `\n---\nSource: ${absoluteUrl(path)}\n`;

function formatDate(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString().slice(0, 10);
}

function companyPageMarkdown(page: CompanyPage): string {
  const out: string[] = [`# ${page.title}`, "", page.intro, ""];
  if (page.showLastUpdated) out.push(`Last updated: ${LEGAL_LAST_UPDATED}`, "");
  for (const block of page.blocks) {
    out.push(`## ${block.heading}`, "");
    for (const p of block.paragraphs ?? []) out.push(p, "");
    if (block.bullets?.length) out.push(...block.bullets.map((b) => `- ${b}`), "");
    if (block.links?.length) {
      out.push(
        ...block.links.map((l) => {
          const href = hrefFor(l.href);
          return href ? `- [${label(l.label)}](${href})` : `- ${label(l.label)}`;
        }),
        ""
      );
    }
  }
  return out.join("\n") + source(page.path);
}

// ---------------------------------------------------------------- pages

async function homeMarkdown(): Promise<string> {
  const [launchStacks, topThreats, verifiedCount, lastSync] = await Promise.all([
    listLaunchStacksFromDb().catch(() => []),
    listTopThreatsForHomepage(10).catch(() => []),
    countDistinctThreatsOnLaunchStacks().catch(() => null),
    getLastCatalogSyncFinishedAt().catch(() => null),
  ]);

  const out: string[] = [
    `# ${SITE_TITLE}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `## ${HERO.headline}`,
    "",
    HERO.subcopy,
    "",
    `- ${link(HERO.primaryCta.label, HERO.primaryCta.href)}`,
    `- ${link(HERO.secondaryCta.label, HERO.secondaryCta.href)}`,
    "",
    "## What you get",
    "",
  ];
  for (const usp of THREE_USPS) {
    const href = hrefFor(usp.href);
    out.push(href ? `### [${label(usp.title)}](${href})` : `### ${label(usp.title)}`, "", usp.body, "");
  }

  out.push("## By the numbers", "");
  for (const tile of STAT_TILES) {
    const value = tile.value === "—" && verifiedCount != null ? String(verifiedCount) : tile.value;
    out.push(`- **${value}** ${tile.label}: ${tile.footnote}`);
  }
  out.push("", `## ${MCP_SECTION.headline}`, "", MCP_SECTION.subcopy, "", "```json", MCP_SECTION.snippet, "```", "");
  out.push(`Works with: ${MCP_SECTION.ides.join(", ")}.`, "");

  if (launchStacks.length) {
    out.push("## Launch stacks", "", ...launchStacks.map((s) => `- ${link(s.name, `/stacks/${s.slug}`)}`), "");
  }
  if (topThreats.length) {
    out.push("## Latest critical and high threats", "");
    for (const t of topThreats) {
      const name = threatName(t);
      const meta = [t.severity, t.cveId, t.isActivelyExploited ? "actively exploited" : null, t.stackNames.join(", ")]
        .filter(Boolean)
        .join(" · ");
      out.push(`- ${name}${meta ? ` — ${meta}` : ""}`);
    }
    out.push("", `Full feed: ${link("Threat feed", "/threats")}`, "");
  }
  const synced = formatDate(lastSync);
  if (synced) out.push(`Catalog last synced: ${synced}`, "");
  return out.join("\n") + source("/");
}

async function stacksIndexMarkdown(): Promise<string> {
  const stacks = await listStacksFromDb();
  const live = stacks.filter((s) => s.catalogStatus === "launch");
  const soon = stacks.filter((s) => s.catalogStatus !== "launch");
  const out = ["# Stacks", "", "Technology stacks with CVE-backed security guardrails.", ""];
  if (live.length) out.push("## Available now", "", ...live.map((s) => `- ${link(s.name, `/stacks/${s.slug}`)}`), "");
  if (soon.length) out.push("## Coming soon", "", ...soon.map((s) => `- ${label(s.name)}`), "");
  return out.join("\n") + source("/stacks");
}

async function stackDetailMarkdown(slug: string): Promise<MarkdownResult> {
  const overview = await getStackOverviewFromDb(slug);
  if (!overview) return notFound(`/stacks/${slug}`);

  const rules = await listRulesPreviewForStackFromDb(slug, 10).catch(() => []);
  const out: string[] = [`# ${overview.name} security posture`, ""];
  const facts = [
    overview.securityGrade ? `Security grade: ${overview.securityGrade}` : null,
    overview.ecosystem ? `Ecosystem: ${overview.ecosystem}` : null,
    `Rules: ${overview.ruleCount}`,
  ].filter(Boolean);
  out.push(facts.join(" · "), "");
  if (overview.gradeRationale) out.push(oneLine(overview.gradeRationale), "");

  const risks = [...(overview.threatMatrix ?? [])]
    .sort((a, b) => (SEVERITY_RANK[a.severity] ?? 9) - (SEVERITY_RANK[b.severity] ?? 9))
    .slice(0, 15);
  if (risks.length) {
    out.push("## Top risks", "");
    for (const r of risks) {
      out.push(`- **${r.severity}**: ${label(r.name)} (${r.publicId}), ${r.isMitigatedByRules ? "mitigated by rules" : "not yet mitigated"}`);
    }
    out.push("");
  }
  if (overview.coverageAreas?.length) {
    out.push("## Coverage", "");
    for (const c of overview.coverageAreas) {
      const pct = c.coveragePercent != null ? `${c.coveragePercent}%` : "n/a";
      out.push(`- ${label(c.areaName)}: ${pct}${c.notes ? ` — ${oneLine(c.notes)}` : ""}`);
    }
    out.push("");
  }
  if (overview.frameworkFeatures?.length) {
    out.push("## What the framework handles", "");
    for (const f of overview.frameworkFeatures) {
      out.push(`- ${label(f.featureName)}: ${f.status}${f.notes ? ` — ${oneLine(f.notes)}` : ""}`);
    }
    out.push("");
  }
  if (rules.length) {
    out.push("## Rules", "", ...rules.map((r) => `- ${link(r.name, `/rules/${r.slug}`)}: ${oneLine(r.description)}`), "");
  }
  out.push(`Generate a guardrail file for this stack: ${link("Rule Composer", "/composer")}`, "");
  return { status: 200, body: out.join("\n") + source(`/stacks/${slug}`) };
}

async function rulesIndexMarkdown(): Promise<string> {
  const { rules } = await listRulesDirectoryFromDb([]);
  const out = ["# Rules directory", "", `${rules.length} CVE-backed security rules.`, ""];
  for (const r of rules.slice(0, 200)) {
    out.push(`- ${link(r.name, `/rules/${r.slug}`)}${r.certified ? " (certified)" : ""}: ${oneLine(r.description)}`);
  }
  return out.join("\n") + "\n" + source("/rules");
}

async function ruleDetailMarkdown(slug: string): Promise<MarkdownResult> {
  const rule = await getRuleDetailFromDb(slug);
  if (!rule) return notFound(`/rules/${slug}`);

  const out: string[] = [`# ${rule.name}`, "", oneLine(rule.description), ""];
  out.push(`Version ${rule.version}${rule.certified ? " · certified" : ""}`, "");
  const body = rule.summaryMdx?.trim() || rule.bodyMdx?.trim();
  if (body) out.push(clip(body, MAX_BODY_CHARS), "");
  if (rule.linkedThreats?.length) {
    out.push("## Linked threats", "");
    for (const t of rule.linkedThreats.slice(0, 50)) {
      const name = threatName(t);
      out.push(`- ${name}${t.cveId ? ` (${t.cveId})` : ""}`);
    }
    out.push("");
  }
  return { status: 200, body: out.join("\n") + source(`/rules/${slug}`) };
}

async function threatsMarkdown(): Promise<string> {
  const { items, total } = await listThreatsPagedFromDb({ sort: "severity", perPage: 50, page: 1 });
  const out = ["# Threat feed", "", `Showing ${items.length} of ${total} tracked threats, most severe first.`, ""];
  for (const t of items) {
    const name = threatName(t);
    const meta = [t.severity, t.cveId ?? t.externalId, t.isActivelyExploited ? "actively exploited" : null]
      .filter(Boolean)
      .join(" · ");
    out.push(`- ${name}${meta ? ` — ${meta}` : ""}`);
  }
  return out.join("\n") + "\n" + source("/threats");
}

function interactiveMarkdown(path: string): string {
  const page = INTERACTIVE_PAGES[path];
  return [
    `# ${page.title}`,
    "",
    `> ${page.description}`,
    "",
    `This page is interactive. Open it in a browser: ${absoluteUrl(path)}`,
    source(path),
  ].join("\n");
}

function notFound(path: string): MarkdownResult {
  return {
    status: 404,
    body: `# Not found\n\nNo page exists at ${absoluteUrl(path)}.\n\nSee ${absoluteUrl("/llms.txt")} for a map of the site.\n`,
  };
}

// ---------------------------------------------------------------- router

/**
 * Adding a page here? Also add it to MARKDOWN_PAGES in next.config.ts, or
 * `Accept: text/markdown` on that URL will keep returning HTML.
 *
 * @param segments URL path segments, for example ["stacks", "nextjs"]. Empty means the home page.
 */
export async function renderMarkdown(segments: string[]): Promise<MarkdownResult> {
  const path = segments.length ? `/${segments.join("/")}` : "/";

  if (segments.some((s) => !SLUG_RE.test(s))) return notFound(path);

  try {
    if (path === "/") return { status: 200, body: await homeMarkdown() };
    if (path === "/stacks") return { status: 200, body: await stacksIndexMarkdown() };
    if (segments[0] === "stacks" && segments.length === 2) return await stackDetailMarkdown(segments[1]);
    if (path === "/rules") return { status: 200, body: await rulesIndexMarkdown() };
    if (segments[0] === "rules" && segments.length === 2) return await ruleDetailMarkdown(segments[1]);
    if (path === "/threats") return { status: 200, body: await threatsMarkdown() };

    const company = COMPANY_PAGES.find((p) => p.path === path);
    if (company) return { status: 200, body: companyPageMarkdown(company) };

    if (path in INTERACTIVE_PAGES) return { status: 200, body: interactiveMarkdown(path) };
  } catch {
    return {
      status: 503,
      body: `# Temporarily unavailable\n\nCatalog data could not be loaded. Try again shortly.\n${source(path)}`,
    };
  }

  return notFound(path);
}
