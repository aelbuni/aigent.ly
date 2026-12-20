import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { WebMcpTools } from "@/components/seo/WebMcpTools";
import { siteGraph } from "@/lib/structured-data";

import "./site.css";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="site-ui flex min-h-full flex-col">
      <JsonLd data={siteGraph()} />
      <WebMcpTools />
      <SiteHeader />
      <div className="flex flex-1 flex-col overflow-x-clip bg-background pt-14">{children}</div>
      <SiteFooter />
    </div>
  );
}
