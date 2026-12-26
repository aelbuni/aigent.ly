import { expect, test } from "@playwright/test";

const MARKDOWN = { Accept: "text/markdown" };

test.describe("Markdown for agents", () => {
  for (const path of ["/", "/about", "/contact", "/terms", "/privacy"]) {
    test(`${path} serves Markdown when asked`, async ({ request }) => {
      const res = await request.get(path, { headers: MARKDOWN });
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("text/markdown");
      expect(res.headers()["vary"]).toMatch(/\bAccept\b/i);
      expect(await res.text()).toMatch(/^# \S/);
    });

    test(`${path} still serves HTML to browsers`, async ({ request }) => {
      const res = await request.get(path, {
        headers: { Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" },
      });
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("text/html");
    });
  }

  test("accepts Markdown among several media types", async ({ request }) => {
    const res = await request.get("/about", {
      headers: { Accept: "text/markdown, text/html;q=0.9, */*;q=0.1" },
    });
    expect(res.headers()["content-type"]).toContain("text/markdown");
  });

  // /rules/new is the submission form, not a rule: it must not be read as /rules/:slug.
  for (const path of ["/rules/new", "/demo/summarizer"]) {
    test(`${path} has no Markdown version and keeps answering HTML`, async ({ request }) => {
      const res = await request.get(path, { headers: MARKDOWN });
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toContain("text/html");
    });
  }

  test("machine-readable files are not rewritten", async ({ request }) => {
    const robots = await request.get("/robots.txt", { headers: MARKDOWN });
    expect(robots.headers()["content-type"]).toContain("text/plain");
    const card = await request.get("/.well-known/mcp/server-card.json", { headers: MARKDOWN });
    expect(card.headers()["content-type"]).toContain("application/json");
  });
});

test.describe("agent discovery files", () => {
  test("MCP server card names the server and its published version", async ({ request }) => {
    const res = await request.get("/.well-known/mcp/server-card.json");
    expect(res.status()).toBe(200);
    const card = await res.json();
    expect(card.serverInfo?.name).toBeTruthy();
    expect(card.serverInfo?.version).toMatch(/^\d+\.\d+\.\d+/);
  });

  test("Organization JSON-LD never carries an empty telephone or address", async ({ request }) => {
    const html = await (await request.get("/")).text();
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
    const nodes = blocks.flatMap((m) => JSON.parse(m[1])["@graph"] ?? []);
    const org = nodes.find((n: { "@type"?: string }) => n["@type"] === "Organization");
    expect(org?.email).toBeTruthy();
    if ("telephone" in org) expect(String(org.telephone).trim()).not.toBe("");
    if ("address" in org) expect(Object.values(org.address).some(Boolean)).toBe(true);
  });
});
