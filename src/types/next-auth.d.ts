import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: { viewerEmail?: string | null } & DefaultSession["user"];
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    viewerEmail?: string | null;
  }
}
