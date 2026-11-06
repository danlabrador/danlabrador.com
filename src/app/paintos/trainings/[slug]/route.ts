import { prisma } from "@/lib/prisma";
import { signInUrl, trainingAccess } from "@/lib/training-access";
import { TRAINING_HEADERS } from "@/lib/trainings";

export const dynamic = "force-dynamic";

function page(status: number, title: string, body: string) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui,sans-serif;background:#0A0A0A;color:#A5A5AF;display:grid;place-items:center;min-height:100vh;margin:0"><main style="max-width:420px;padding:24px"><h1 style="color:#fff;font-size:22px">${title}</h1><p style="line-height:1.6">${body}</p><p><a style="color:#D4AF37" href="/paintos/trainings">All trainings</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const access = await trainingAccess();
  if (access.kind === "signed-out") {
    return new Response(null, { status: 302, headers: { Location: signInUrl(`/paintos/trainings/${slug}`), "Cache-Control": "no-store" } });
  }
  if (access.kind === "denied") {
    return page(403, "Not on the list", "Your GitHub account isn't on the PaintOS training list. Ask Dan to add the email on your GitHub account.");
  }
  const training = await prisma.training.findUnique({ where: { slug }, select: { html: true, published: true } });
  if (!training || (!training.published && !access.admin)) {
    return page(404, "Training not found", "This training doesn't exist, or it hasn't been published yet.");
  }
  return new Response(training.html, { status: 200, headers: TRAINING_HEADERS });
}
