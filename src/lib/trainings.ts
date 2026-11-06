import { createHash } from "node:crypto";

export const TRAINING_MAX_BYTES = 3 * 1024 * 1024;
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

export function looksLikeHtmlDocument(html: string): boolean {
  const head = html.slice(0, 2048).toLowerCase();
  return head.includes("<!doctype html") || head.includes("<html");
}

// Headers for a served training page. The page runs its own scripts, so it is
// sandboxed into an opaque origin: it cannot read this site's cookies or call
// its APIs as the viewer. Popups stay allowed so its links open new tabs.
export const TRAINING_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy":
    "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads",
};
