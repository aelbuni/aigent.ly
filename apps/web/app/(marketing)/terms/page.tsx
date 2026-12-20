import type { Metadata } from "next";

import { CompanyPageView } from "@/components/layout/CompanyPageView";
import { TERMS_PAGE } from "@/lib/company-content";
import { canonicalFor, LEGAL_LAST_UPDATED } from "@/lib/site";

export const metadata: Metadata = {
  title: TERMS_PAGE.title,
  description: TERMS_PAGE.description,
  alternates: canonicalFor(TERMS_PAGE.path),
};

export default function TermsPage() {
  return <CompanyPageView page={TERMS_PAGE} lastUpdated={LEGAL_LAST_UPDATED} />;
}
