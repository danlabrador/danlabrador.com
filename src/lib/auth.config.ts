// Edge-safe auth config. Does NOT reference Prisma — imported by proxy.ts,
// which runs on the Edge Runtime. The full config (with the adapter) lives
// in auth.ts and is only imported by Node runtime code paths.

import type { NextAuthConfig } from "next-auth";
import GitHub from "next-auth/providers/github";
import { canSignIn, isAdminEmail } from "@/lib/access";

export const authConfig: NextAuthConfig = {
  providers: [
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  ],
  pages: {
    signIn: "/admin/signin",
  },
  callbacks: {
    async signIn({ user }) {
      // Admins and training viewers may sign in. Admin rights are checked
      // separately on every admin path, so a viewer session is not an admin.
      return canSignIn(user.email);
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
