/**
 * Escape text for use as Markdown link text, `[text](…)`.
 *
 * The backslash has to be escaped along with the brackets. Escaping only `[` and `]` turns an
 * input `\]` into `\\]`: the two backslashes become one literal backslash and the `]` is bare
 * again, so it ends the link text early. Doing all three in one pass avoids re-escaping.
 */
export function escapeLinkText(text: string): string {
  return text.replace(/[\\[\]]/g, "\\$&");
}

/**
 * A link target that is safe inside Markdown `[text](target)`.
 *
 * Some of what we link to (threat source URLs) comes from third-party advisory feeds. In
 * Markdown, a stray `)` or a space would end the link early and turn the rest of the string
 * into free text that an agent reads as part of the page. So: http(s) only, normalised by the
 * URL parser, with the characters that can end or break a link target percent-encoded.
 *
 * Returns null when the value is not a usable http(s) URL, so callers can drop the link.
 */
export function safeHref(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  return url.href.replace(/[()<>\s]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase().padStart(2, "0")}`);
}
