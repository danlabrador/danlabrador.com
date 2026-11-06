import { requireAdmin } from "@/lib/admin/require-admin";
import { prisma } from "@/lib/prisma";
import { TrainingsManager } from "@/app/admin/trainings/trainings-manager";

export const dynamic = "force-dynamic";

export default async function TrainingsAdminPage() {
  await requireAdmin();
  const rows = await prisma.training.findMany({
    orderBy: { updatedAt: "desc" },
    select: { id: true, slug: true, title: true, summary: true, published: true, bytes: true, sha256: true, publicBytes: true, updatedAt: true },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          PaintOS
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Trainings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Upload a self-contained HTML file. Published trainings show at
          /paintos/trainings/&lt;slug&gt; for anyone on the viewer allow-list. Add an
          optional public version and everyone else sees that one at the same
          link. Drafts are only visible to admins.
        </p>
      </header>
      <TrainingsManager
        initial={rows.map((r) => ({ ...r, summary: r.summary ?? "", updatedAt: r.updatedAt.toISOString() }))}
      />
    </div>
  );
}
