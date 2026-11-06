"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin/require-admin";
import { SLUG_RE, TRAINING_MAX_BYTES, looksLikeHtmlDocument, sha256 } from "@/lib/trainings";

const saveSchema = z.object({
  id: z.string().optional(),
  slug: z.string().trim().regex(SLUG_RE, "Use lowercase letters, numbers and dashes"),
  title: z.string().trim().min(1, "Title is required").max(200),
  summary: z.string().trim().max(500).optional().default(""),
  published: z.boolean().default(false),
  // Omitted on edit when the file is not being replaced.
  html: z.string().optional(),
  // Optional public version: a string replaces it, null removes it, undefined keeps it.
  publicHtml: z.string().nullable().optional(),
});

type Result = { ok: true; id: string } | { ok: false; error: string };

export async function saveTraining(input: z.infer<typeof saveSchema>): Promise<Result> {
  await requireAdmin();
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }
  const { id, slug, title, summary, published, html, publicHtml } = parsed.data;

  let file: { html: string; bytes: number; sha256: string } | undefined;
  if (html !== undefined) {
    const bytes = Buffer.byteLength(html, "utf8");
    if (bytes > TRAINING_MAX_BYTES) return { ok: false, error: "File is over 3 MB" };
    if (!looksLikeHtmlDocument(html)) return { ok: false, error: "That isn't a full HTML document" };
    file = { html, bytes, sha256: sha256(html) };
  }
  if (!id && !file) return { ok: false, error: "Choose an HTML file" };

  let pub: { publicHtml: string | null; publicBytes: number | null; publicSha256: string | null } | undefined;
  if (publicHtml === null) pub = { publicHtml: null, publicBytes: null, publicSha256: null };
  else if (publicHtml !== undefined) {
    const bytes = Buffer.byteLength(publicHtml, "utf8");
    if (bytes > TRAINING_MAX_BYTES) return { ok: false, error: "Public file is over 3 MB" };
    if (!looksLikeHtmlDocument(publicHtml)) return { ok: false, error: "The public file isn't a full HTML document" };
    pub = { publicHtml, publicBytes: bytes, publicSha256: sha256(publicHtml) };
  }

  const clash = await prisma.training.findUnique({ where: { slug }, select: { id: true } });
  if (clash && clash.id !== id) return { ok: false, error: `The slug "${slug}" is taken` };

  const meta = { slug, title, summary: summary || null, published };
  let row: { id: string };
  try {
    row = id
      ? await prisma.training.update({ where: { id }, data: { ...meta, ...(file ?? {}), ...(pub ?? {}) }, select: { id: true } })
      : await prisma.training.create({ data: { ...meta, ...file!, ...(pub ?? {}) }, select: { id: true } });
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "P2002") return { ok: false, error: `The slug "${slug}" is taken` };
    if (code === "P2025") return { ok: false, error: "This training was deleted. Reload the page." };
    throw err;
  }

  revalidatePath("/admin/trainings");
  revalidatePath("/paintos/trainings");
  return { ok: true, id: row.id };
}

export async function deleteTraining(id: string): Promise<{ ok: boolean }> {
  await requireAdmin();
  await prisma.training.delete({ where: { id } });
  revalidatePath("/admin/trainings");
  revalidatePath("/paintos/trainings");
  return { ok: true };
}
