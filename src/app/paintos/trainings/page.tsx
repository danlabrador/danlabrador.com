import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { signInUrl, trainingAccess } from "@/lib/training-access";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "PaintOS trainings",
  robots: { index: false, follow: false },
};

export default async function TrainingsIndex() {
  const access = await trainingAccess();
  if (access.kind === "signed-out") redirect(signInUrl("/paintos/trainings"));

  if (access.kind === "denied") {
    return (
      <main className="mx-auto max-w-xl px-6 py-24">
        <h1 className="text-2xl font-semibold tracking-tight">Not on the list</h1>
        <p className="mt-3 text-muted-foreground">
          Your GitHub account isn&rsquo;t on the PaintOS training list. Add your
          @paintos.com email to GitHub and verify it, then sign in again.
        </p>
        <p className="mt-6">
          <Link href="/admin/signin" className="underline underline-offset-4">Use a different account</Link>
        </p>
      </main>
    );
  }

  const rows = await prisma.training.findMany({
    where: access.admin ? {} : { published: true },
    orderBy: { updatedAt: "desc" },
    select: { slug: true, title: true, summary: true, published: true, updatedAt: true },
  });

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">PaintOS</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Trainings</h1>
      <ul className="mt-8 space-y-3">
        {rows.length === 0 && <li className="text-muted-foreground">Nothing published yet.</li>}
        {rows.map((r) => (
          <li key={r.slug}>
            <Link href={`/paintos/trainings/${r.slug}`} prefetch={false}
              className="block rounded-lg border border-border/60 p-5 transition-colors hover:border-foreground/40 focus-visible:outline-2 focus-visible:outline-offset-2">
              <span className="block text-lg font-medium">{r.title}</span>
              {r.summary && <span className="mt-1 block text-sm text-muted-foreground">{r.summary}</span>}
              <span className="mt-2 block text-xs text-muted-foreground">
                Updated {formatDate(r.updatedAt.toISOString())}{!r.published && " | draft, admins only"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
