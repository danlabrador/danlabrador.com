// Who may do what. Edge-safe: reads env only, never Prisma, so proxy.ts can use it.
//
// ADMIN_EMAIL_ALLOWLIST      comma-separated emails. Full admin.
// TRAINING_VIEWER_ALLOWLIST  comma-separated emails or "@domain.com" entries.
//                            May sign in and read /paintos/trainings. Admins always can.

function list(name: string): string[] {
  return (process.env[name] ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function norm(email: string | null | undefined): string | null {
  const e = email?.trim().toLowerCase();
  return e ? e : null;
}

export function isAdminEmail(email: string | null | undefined): boolean {
  const e = norm(email);
  return e !== null && list("ADMIN_EMAIL_ALLOWLIST").includes(e);
}

export function isTrainingViewerEmail(email: string | null | undefined): boolean {
  const e = norm(email);
  if (e === null) return false;
  if (isAdminEmail(e)) return true;
  const domain = e.slice(e.lastIndexOf("@"));
  return list("TRAINING_VIEWER_ALLOWLIST").some((entry) =>
    entry.startsWith("@") ? entry === domain : entry === e,
  );
}

export function canSignIn(email: string | null | undefined): boolean {
  return isAdminEmail(email) || isTrainingViewerEmail(email);
}
