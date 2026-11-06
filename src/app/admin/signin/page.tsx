import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { auth, signIn } from "@/lib/auth";
import { isAdminEmail } from "@/lib/access";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/brand-icons";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

function sameSitePath(cb: string | undefined, host: string | null): string | null {
  if (!cb) return null;
  try {
    if (cb.startsWith("/") && !cb.startsWith("//") && !cb.startsWith("/\\")) {
      const u = new URL(cb, "http://local.invalid");
      return u.pathname + u.search + u.hash;
    }
    const u = new URL(cb);
    if ((u.protocol === "https:" || u.protocol === "http:") && host && u.host === host) {
      return u.pathname + u.search + u.hash;
    }
  } catch {}
  return null;
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const session = await auth();
  const { callbackUrl } = await searchParams;
  // Only follow same-site targets (a path, or a full URL on this host),
  // and never send a viewer into /admin.
  const target = sameSitePath(callbackUrl, (await headers()).get("host"));
  if (session?.user) {
    if (isAdminEmail(session.user.email)) redirect(target ?? "/admin");
    redirect(target && !target.startsWith("/admin") ? target : "/paintos/trainings");
  }

  return (
    <div className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm space-y-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            danlabrador.com
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in with GitHub. Your account must be on the allow-list to
            continue.
          </p>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("github", { redirectTo: target ?? "/admin" });
          }}
        >
          <Button type="submit" className="w-full" size="lg">
            <GitHubIcon className="size-4" /> Continue with GitHub
          </Button>
        </form>
      </div>
    </div>
  );
}
