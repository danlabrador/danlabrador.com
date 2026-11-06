import { redirect } from "next/navigation";
import { headers } from "next/headers";
import type { Metadata } from "next";
import { auth, signIn } from "@/lib/auth";
import { isAdminEmail } from "@/lib/access";
import { sameSitePath } from "@/lib/safe-redirect";
import { Button } from "@/components/ui/button";
import { GitHubIcon } from "@/components/brand-icons";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; error?: string }>;
}) {
  const session = await auth();
  const { callbackUrl, error } = await searchParams;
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

        {error && (
          <p role="alert" className="rounded-md border border-border/60 bg-muted/40 p-3 text-sm">
            {error === "AccessDenied"
              ? "None of the verified emails on your GitHub account is on the allow-list. Add your work email to GitHub (Settings, Emails), verify it, then try again. If it still fails, ask Dan to add you."
              : "Sign-in didn't work. Try again."}
          </p>
        )}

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
