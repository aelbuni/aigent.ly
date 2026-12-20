import type { Metadata } from "next";

import { CompanyPageView } from "@/components/layout/CompanyPageView";
import { PRIVACY_PAGE } from "@/lib/company-content";
import { canonicalFor, LEGAL_LAST_UPDATED } from "@/lib/site";

export const metadata: Metadata = {
  title: PRIVACY_PAGE.title,
  description: PRIVACY_PAGE.description,
  alternates: canonicalFor(PRIVACY_PAGE.path),
};

export default function PrivacyPage() {
  return <CompanyPageView page={PRIVACY_PAGE} lastUpdated={LEGAL_LAST_UPDATED} />;
}
