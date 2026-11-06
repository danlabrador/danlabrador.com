// Returns a path on this site, or null. The final value is checked after URL
// parsing, because parsing can turn "/.//evil.com" into "//evil.com".
export function sameSitePath(cb: string | undefined, host: string | null): string | null {
  if (!cb) return null;
  const safe = (u: URL) => {
    const p = u.pathname + u.search + u.hash;
    return /^\/(?![\/\\])/.test(p) ? p : null;
  };
  try {
    if (cb.startsWith("/")) {
      const u = new URL(cb, "http://local.invalid");
      return u.host === "local.invalid" ? safe(u) : null;
    }
    const u = new URL(cb);
    if ((u.protocol === "https:" || u.protocol === "http:") && host && u.host === host) return safe(u);
  } catch {}
  return null;
}
