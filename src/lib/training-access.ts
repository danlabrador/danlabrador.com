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
  if (!isTrainingViewerEmail(email)) return { kind: "denied", email };
  return { kind: "viewer", email: email!, admin: isAdminEmail(email) };
}

export function signInUrl(path: string) {
  return `/admin/signin?callbackUrl=${encodeURIComponent(path)}`;
}
