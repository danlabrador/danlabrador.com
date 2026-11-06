// Edge-safe auth config. Does NOT reference Prisma — imported by proxy.ts,
// which runs on the Edge Runtime. The full config (with the adapter) lives
// in auth.ts and is only imported by Node runtime code paths.

import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import { isAdminEmail, isTrainingViewerEmail } from "@/lib/access";

// GitHub hands Auth.js one email (public, else primary). Teammates often have a
// personal primary and a work address as a verified secondary, so viewer access
// checks every VERIFIED address. Admin access still uses the primary only.
async function verifiedGithubEmails(accessToken?: string): Promise<string[]> {
  if (!accessToken) return [];
  try {
    const res = await fetch("https://api.github.com/user/emails", {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json", "User-Agent": "danlabrador.com" },
      cache: "no-store",
    });
    if (!res.ok) return [];
    const rows = (await res.json()) as { email: string; verified: boolean }[];
    return rows.filter((r) => r.verified).map((r) => r.email.toLowerCase());
  } catch {
    return []; // fail closed
  }
}

export const authConfig: NextAuthConfig = {
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  ],
  pages: {
    signIn: "/admin/signin",
    error: "/admin/signin",
  },
  callbacks: {
    async signIn({ user, account }) {
      // Admins and training viewers may sign in. Admin rights are checked
      // separately on every admin path, so a viewer session is not an admin.
      if (isAdminEmail(user.email)) return true;
      const emails = await verifiedGithubEmails(account?.access_token ?? undefined);
      return emails.some(isTrainingViewerEmail);
    },
    async jwt({ token, user, account }) {
      if (account) {
        // Sign-in time only: remember which verified address grants viewer access.
        if (isAdminEmail(user?.email)) {
          token.viewerEmail = user!.email!.toLowerCase();
        } else {
          const emails = await verifiedGithubEmails(account.access_token ?? undefined);
          token.viewerEmail = emails.find(isTrainingViewerEmail) ?? null;
          // Fail closed: if GitHub didn't confirm a team address this time
          // (e.g. the API failed between signIn and here), issue no session
          // rather than one that can't open anything. Auth.js clears the cookie.
          if (!token.viewerEmail) return null;
        }
      }
      return token;
    },
    session({ session, token }) {
      session.user.viewerEmail = (token.viewerEmail as string | null | undefined) ?? null;
      return session;
    },
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      const isAdminPath = path.startsWith("/admin");
      const isSignIn = path === "/admin/signin";
      if (!isAdminPath || isSignIn) return true;
      if (!auth?.user) return false; // -> sign-in page
      if (isAdminEmail(auth.user.email)) return true;
      // Signed in, but a viewer: send them to the trainings, never into admin.
      return Response.redirect(new URL("/paintos/trainings", request.nextUrl));
    },
  },
};
