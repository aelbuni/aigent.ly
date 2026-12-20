import type { MetadataRoute } from "next";

import {
  getLastCatalogSyncFinishedAt,
  listLaunchStacksFromDb,
  listRulesDirectoryFromDb,
} from "@/lib/catalog-from-db";
import { absoluteUrl, LEGAL_LAST_UPDATED } from "@/lib/site";

/**
 * /sitemap.xml
 *
 * Rendered per request so stacks and rules appear as soon as they are
 * published. The database lookups are best-effort: if Postgres is down the
 * sitemap still lists every static page instead of failing.
 */
export const dynamic = "force-dynamic";

type StaticEntry = {
  path: string;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;
  priority: number;
  /** Pages whose content follows the daily catalog sync. */
  catalog?: boolean;
  lastModified?: string;
};

const STATIC_PAGES: StaticEntry[] = [
  { path: "/", changeFrequency: "daily", priority: 1, catalog: true },
  { path: "/composer", changeFrequency: "weekly", priority: 0.9 },
  { path: "/stacks", changeFrequency: "daily", priority: 0.9, catalog: true },
  { path: "/rules", changeFrequency: "daily", priority: 0.8, catalog: true },
  { path: "/threats", changeFrequency: "daily", priority: 0.8, catalog: true },
  { path: "/explore", changeFrequency: "weekly", priority: 0.6 },
  { path: "/learn", changeFrequency: "monthly", priority: 0.6 },
  { path: "/news", changeFrequency: "daily", priority: 0.5 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/work-with-us", changeFrequency: "monthly", priority: 0.4 },
  { path: "/contributing", changeFrequency: "monthly", priority: 0.4 },
  { path: "/submit-stack", changeFrequency: "monthly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2, lastModified: LEGAL_LAST_UPDATED },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2, lastModified: LEGAL_LAST_UPDATED },
];

async function bestEffort<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch {
    return fallback;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [lastSync, stacks, rules] = await Promise.all([
    bestEffort(() => getLastCatalogSyncFinishedAt(), null),
    bestEffort(() => listLaunchStacksFromDb(), []),
    bestEffort(async () => (await listRulesDirectoryFromDb([])).rules, []),
  ]);
  const catalogModified = lastSync ?? undefined;

  const entries: MetadataRoute.Sitemap = STATIC_PAGES.map((p) => ({
    url: absoluteUrl(p.path),
    lastModified: p.lastModified ?? (p.catalog ? catalogModified : undefined),
    changeFrequency: p.changeFrequency,
    priority: p.priority,
  }));

  for (const s of stacks) {
    entries.push({
      url: absoluteUrl(`/stacks/${s.slug}`),
      lastModified: catalogModified,
      changeFrequency: "daily",
      priority: 0.7,
    });
  }

  for (const r of rules) {
    entries.push({
      url: absoluteUrl(`/rules/${r.slug}`),
      lastModified: catalogModified,
      changeFrequency: "weekly",
      priority: 0.5,
    });
  }

  return entries;
}
