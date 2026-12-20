import type { Metadata } from "next";

import { HomeView } from "@/components/home/HomeView";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  countDistinctThreatsOnLaunchStacks,
  listLaunchStacksFromDb,
  listTopThreatsForHomepage,
} from "@/lib/catalog-from-db";
import { canonicalFor, SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import { graph, softwareApplicationNode, webPageNode } from "@/lib/structured-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: {
    absolute: "Aigent.ly — Vulnerability Prevention for AI-Generated Code",
  },
  description:
    "Open-source vulnerability prevention layer for AI-generated code. Daily CVE updates from NVD, GHSA, and CISA KEV — injected directly into Cursor, Claude Code, Windsurf, and Copilot.",
  alternates: canonicalFor("/"),
  openGraph: {
    title: "Aigent.ly — Vulnerability Prevention for AI-Generated Code",
    description:
      "Open-source vulnerability prevention layer for AI-generated code. Daily CVE updates from NVD, GHSA, and CISA KEV — injected directly into Cursor, Claude Code, Windsurf, and Copilot.",
    url: "https://aigent.ly",
    images: [
      {
        url: "https://aigent.ly/og-image.png",
        width: 1200,
        height: 630,
        alt: "Aigent.ly — open-source vulnerability prevention layer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Aigent.ly — Vulnerability Prevention for AI-Generated Code",
    description:
      "Open-source vulnerability prevention layer for AI-generated code. Daily CVE updates injected into Cursor, Claude Code, and Copilot.",
    images: ["https://aigent.ly/og-image.png"],
  },
};

export default async function Home() {
  const [launchStacks, topThreats] = await Promise.all([
    listLaunchStacksFromDb().catch(() => []),
    listTopThreatsForHomepage(10).catch(() => []),
  ]);
  let verifiedThreatCount: number | null = null;
  try {
    verifiedThreatCount = await countDistinctThreatsOnLaunchStacks();
  } catch {
    verifiedThreatCount = null;
  }

  return (
    <>
      <JsonLd
        data={graph(
          webPageNode({ path: "/", name: SITE_TITLE, description: SITE_DESCRIPTION }),
          softwareApplicationNode()
        )}
      />
      <HomeView
        launchStacks={launchStacks}
        verifiedThreatCount={verifiedThreatCount}
        topThreats={topThreats}
      />
    </>
  );
}
