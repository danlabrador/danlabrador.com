import { auth } from "@/lib/auth";
import { isAdminEmail, isTrainingViewerEmail } from "@/lib/access";

export type TrainingAccess =
  | { kind: "signed-out" }
  | { kind: "denied"; email: string | null }
  | { kind: "viewer"; email: string; admin: boolean };

export async function trainingAccess(): Promise<TrainingAccess> {
  const session = await auth();
  const email = session?.user?.email ?? null;
  if (!session?.user) return { kind: "signed-out" };
  const admin = isAdminEmail(email);
  // viewerEmail is the verified GitHub address that matched the allow-list at
  // sign-in. Re-checked here so removing someone from the list takes effect.
  const viewerEmail = session.user.viewerEmail ?? null;
  if (!admin && !isTrainingViewerEmail(viewerEmail)) return { kind: "denied", email };
  return { kind: "viewer", email: (admin ? email : viewerEmail)!, admin };
}

export function signInUrl(path: string) {
  return `/admin/signin?callbackUrl=${encodeURIComponent(path)}`;
}
