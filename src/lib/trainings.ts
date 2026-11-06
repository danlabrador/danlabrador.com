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

// Headers for a served training page. It runs its own inline scripts, so the
// policy below lets it render but not talk to anything: no fetch or XHR
// (connect-src), no form posts, no framing. The session cookie is httpOnly, so
// its scripts cannot read it either. Links and new tabs still work.
export const TRAINING_HEADERS: Record<string, string> = {
  "Content-Type": "text/html; charset=utf-8",
  "Cache-Control": "private, no-store",
  // One URL serves a team body and a public body. Vary keeps any future
  // shared cache from mixing them up if caching is ever turned on.
  Vary: "Cookie",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": [
    "default-src 'none'",
    "script-src 'unsafe-inline'",
    "style-src 'unsafe-inline'",
    "img-src data: blob:",
    "font-src data:",
    "media-src data: blob:",
    "connect-src 'none'",
    "form-action 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join("; "),
};
