import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminEmail } from "@/lib/access";

// Signed in is not enough: training viewers can sign in too.
export async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/admin/signin");
  if (!isAdminEmail(session.user.email)) redirect("/paintos/trainings");
  return session;
}
