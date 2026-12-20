import type { Metadata } from "next";

import { CompanyPageView } from "@/components/layout/CompanyPageView";
import { CONTACT_PAGE } from "@/lib/company-content";
import { canonicalFor } from "@/lib/site";

export const metadata: Metadata = {
  title: CONTACT_PAGE.title,
  description: CONTACT_PAGE.description,
  alternates: canonicalFor(CONTACT_PAGE.path),
};

export default function ContactPage() {
  return <CompanyPageView page={CONTACT_PAGE} />;
}
