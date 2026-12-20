import type { Metadata } from "next";

import { CompanyPageView } from "@/components/layout/CompanyPageView";
import { ABOUT_PAGE } from "@/lib/company-content";
import { canonicalFor } from "@/lib/site";

export const metadata: Metadata = {
  title: ABOUT_PAGE.title,
  description: ABOUT_PAGE.description,
  alternates: canonicalFor(ABOUT_PAGE.path),
};

export default function AboutPage() {
  return <CompanyPageView page={ABOUT_PAGE} />;
}
