import Link from "next/link";
import type { ReactNode } from "react";

import type { CompanyPage, ContentLink } from "@/lib/company-content";
import { CONTACT_EMAIL } from "@/lib/site";

/** Turn the contact address inside a sentence into a real mailto: link. */
function withEmailLinks(text: string): ReactNode[] {
  return text.split(CONTACT_EMAIL).flatMap((part, i, parts) => {
    const nodes: ReactNode[] = [part];
    if (i < parts.length - 1) {
      nodes.push(
        <a
          key={`mail-${i}`}
          href={`mailto:${CONTACT_EMAIL}`}
          className="font-semibold text-primary hover:underline"
        >
          {CONTACT_EMAIL}
        </a>
      );
    }
    return nodes;
  });
}

function ContentAnchor({ link }: { link: ContentLink }) {
  const className = "font-semibold text-primary hover:underline";
  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className}>
        {link.label} →
      </Link>
    );
  }
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label} ↗
    </a>
  );
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function CompanyPageView({
  page,
  lastUpdated,
}: {
  page: CompanyPage;
  lastUpdated?: string;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:px-gutter">
      <header className="mb-12">
        <span className="mb-4 inline-block font-mono-label text-xs uppercase tracking-widest text-primary">
          {page.eyebrow}
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-on-surface sm:text-4xl">
          {page.title}
        </h1>
        <p className="mt-4 text-lg text-on-surface-variant">{page.intro}</p>
        {page.showLastUpdated && lastUpdated ? (
          <p className="mt-3 text-sm text-on-surface-variant">
            Last updated: <time dateTime={lastUpdated}>{formatDate(lastUpdated)}</time>
          </p>
        ) : null}
      </header>

      <div className="space-y-10">
        {page.blocks.map((block) => (
          <section key={block.heading}>
            <h2 className="text-xl font-semibold text-on-surface">{block.heading}</h2>
            {block.paragraphs?.map((p) => (
              <p key={p} className="mt-3 text-on-surface-variant">
                {withEmailLinks(p)}
              </p>
            ))}
            {block.bullets ? (
              <ul className="mt-3 list-disc space-y-2 pl-5 text-on-surface-variant">
                {block.bullets.map((b) => (
                  <li key={b}>{withEmailLinks(b)}</li>
                ))}
              </ul>
            ) : null}
            {block.links ? (
              <p className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                {block.links.map((l) => (
                  <ContentAnchor key={l.href} link={l} />
                ))}
              </p>
            ) : null}
          </section>
        ))}
      </div>
    </article>
  );
}
