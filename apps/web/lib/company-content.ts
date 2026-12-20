import {
  CONTACT_EMAIL,
  GITHUB_ISSUES_URL,
  GITHUB_SECURITY_URL,
  GITHUB_URL,
  LICENSE_NAME,
  NPM_PACKAGE,
} from "@/lib/site";

/**
 * About / Contact / Terms / Privacy copy.
 *
 * One typed source rendered three ways: the HTML pages, the Markdown
 * representation (Accept: text/markdown) and llms.txt. Keep statements here
 * limited to things that are true of the codebase today.
 */

export type ContentLink = { label: string; href: string };

export type ContentBlock = {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  links?: ContentLink[];
};

export type CompanyPage = {
  path: "/about" | "/contact" | "/terms" | "/privacy";
  title: string;
  /** Used for <meta description>, llms.txt and the sitemap. */
  description: string;
  eyebrow: string;
  intro: string;
  blocks: ContentBlock[];
  /** Legal pages show a "last updated" line. */
  showLastUpdated?: boolean;
};

export const ABOUT_PAGE: CompanyPage = {
  path: "/about",
  title: "About",
  eyebrow: "About",
  description:
    "Aigent.ly is a free, open-source MCP server and catalog that injects live CVE-backed security guardrails into AI coding tools.",
  intro:
    "AI coding tools write code fast, but they write it from training data that is months or years old. Aigent.ly closes that gap: it turns this week's published vulnerabilities into guardrails your AI assistant follows while it writes code.",
  blocks: [
    {
      heading: "What it does",
      paragraphs: [
        "Aigent.ly is a free, open-source MCP server and catalog. It reads a daily-updated catalog of CVE-backed threats and delivers the relevant rules to Claude Code, Cline, Cursor, GitHub Copilot and Windsurf as you work.",
      ],
    },
    {
      heading: "Where the data comes from",
      paragraphs: [
        "The catalog is refreshed daily from public vulnerability sources: NVD, GitHub Security Advisories (GHSA), CISA Known Exploited Vulnerabilities, OSV, npm Audit and EPSS exploit-probability scores. Threats are grouped into rules for each technology stack, and rules are summarised into guardrail files.",
      ],
    },
    {
      heading: "How it works",
      bullets: [
        "Sync: fetch and normalise new advisories every day.",
        "Amplify: describe how AI-generated code typically triggers each threat.",
        "Summarise: cluster threats into rules, then into per-stack guardrails.",
        "Export: publish the catalog as JSON that the MCP server reads locally.",
      ],
    },
    {
      heading: "Open source",
      paragraphs: [
        `The catalog, pipeline and MCP server are published under the ${LICENSE_NAME} licence on GitHub. The MCP server (${NPM_PACKAGE}) runs on your machine, needs no API key or account, and sends no telemetry.`,
      ],
      links: [
        { label: "Source on GitHub", href: GITHUB_URL },
        { label: "Contribute", href: "/work-with-us" },
      ],
    },
    {
      heading: "Who runs it",
      paragraphs: [
        "Aigent.ly is an independent open-source project, maintained in public. Questions, corrections and contributions are welcome.",
      ],
      links: [{ label: "Contact", href: "/contact" }],
    },
  ],
};

export const CONTACT_PAGE: CompanyPage = {
  path: "/contact",
  title: "Contact",
  eyebrow: "Contact",
  description:
    "How to reach Aigent.ly: general enquiries, bug reports, security disclosures and contributions.",
  intro: "The fastest way to reach the project depends on what you need.",
  blocks: [
    {
      heading: "General enquiries and teams",
      paragraphs: [
        `Email ${CONTACT_EMAIL} for questions, help rolling Aigent.ly out across an engineering team, or custom rules for an internal stack.`,
      ],
    },
    {
      heading: "Bugs and feature requests",
      paragraphs: ["Open an issue on GitHub so others can follow along."],
      links: [{ label: "Open an issue", href: GITHUB_ISSUES_URL }],
    },
    {
      heading: "Security vulnerabilities",
      paragraphs: [
        "Please report vulnerabilities privately instead of opening a public issue. The security policy explains how.",
      ],
      links: [{ label: "Security policy", href: GITHUB_SECURITY_URL }],
    },
    {
      heading: "Contributing",
      paragraphs: [
        "Want to add a stack or sharpen the rules? No permission needed, just a pull request.",
      ],
      links: [{ label: "How to contribute", href: "/work-with-us" }],
    },
  ],
};

export const TERMS_PAGE: CompanyPage = {
  path: "/terms",
  title: "Terms of Use",
  eyebrow: "Legal",
  showLastUpdated: true,
  description:
    "Terms for using the Aigent.ly website and its public vulnerability catalog.",
  intro: `These terms cover your use of the Aigent.ly website and the public catalog data it publishes. The Aigent.ly source code is licensed separately under ${LICENSE_NAME}.`,
  blocks: [
    {
      heading: "Using the site",
      bullets: [
        "The site is free to use and does not require an account.",
        "Automated access by crawlers and AI agents is welcome at a reasonable rate. Do not overload the service or try to bypass rate limits.",
        "Do not use the site to attack or probe other systems.",
      ],
    },
    {
      heading: "Information, not advice",
      paragraphs: [
        "Guardrails, rules and threat summaries are built from public vulnerability data with AI-assisted summarisation. They help reduce risk but do not guarantee that code is secure. Review generated code, and do not rely on Aigent.ly as your only security control.",
      ],
    },
    {
      heading: "No warranty",
      paragraphs: [
        "The site and catalog are provided “as is”, without warranty of any kind, including accuracy, completeness or fitness for a particular purpose. To the extent the law allows, the maintainers are not liable for losses arising from use of the site or catalog.",
      ],
    },
    {
      heading: "Licences and third-party data",
      paragraphs: [
        `Source code is licensed under ${LICENSE_NAME}. Vulnerability records come from third-party sources (NVD, GHSA, CISA KEV, OSV, EPSS) and remain subject to those sources' own terms.`,
      ],
    },
    {
      heading: "Changes",
      paragraphs: [
        "These terms may be updated. The date above shows the latest revision, and continued use after a change means you accept it.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: [`Questions about these terms: ${CONTACT_EMAIL}.`],
    },
  ],
};

export const PRIVACY_PAGE: CompanyPage = {
  path: "/privacy",
  title: "Privacy Policy",
  eyebrow: "Legal",
  showLastUpdated: true,
  description:
    "What Aigent.ly collects, why, and how to ask about it. No analytics, no advertising, no accounts for visitors.",
  intro: "Aigent.ly collects as little as possible. This page explains what, and why.",
  blocks: [
    {
      heading: "Browsing the site",
      paragraphs: [
        "You can read every public page without an account. We do not run analytics, advertising or tracking scripts, and the public pages do not set cookies.",
        "Icon fonts are loaded from Google Fonts, so your browser requests them directly from Google.",
      ],
    },
    {
      heading: "Server logs",
      paragraphs: [
        "Like any web host, the infrastructure serving this site may log standard request data (IP address, user agent, requested URL and time) to operate and secure the service.",
      ],
    },
    {
      heading: "Stack submissions",
      paragraphs: [
        "If you propose a new stack, we store what you enter in the form: stack name, ecosystem, description, an optional GitHub URL and optional notes. Please do not put personal data in the free-text fields. Submissions are used only to review and build the stack.",
      ],
    },
    {
      heading: "Maintainer sign-in",
      paragraphs: [
        "Maintainers sign in with GitHub. For them we store the name, email address and avatar that GitHub shares, plus a session cookie. Visitors never need to sign in.",
      ],
    },
    {
      heading: "The MCP server",
      paragraphs: [
        `The ${NPM_PACKAGE} package runs on your machine, reads the catalog locally, needs no API key or account, and sends no telemetry.`,
      ],
    },
    {
      heading: "Questions and removal requests",
      paragraphs: [
        `To ask what we hold about you, or to have a submission removed, email ${CONTACT_EMAIL}.`,
      ],
    },
  ],
};

export const COMPANY_PAGES: readonly CompanyPage[] = [
  ABOUT_PAGE,
  CONTACT_PAGE,
  TERMS_PAGE,
  PRIVACY_PAGE,
];
