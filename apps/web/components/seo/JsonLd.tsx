/**
 * Renders a JSON-LD <script>. Pass only first-party data built in
 * `lib/structured-data.ts`, never request input.
 *
 * `dangerouslySetInnerHTML` is the documented way to emit JSON-LD in React,
 * because React would otherwise HTML-escape the quotes inside the script.
 * Escaping "<" as \u003c means no string value can close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
