import { prisma } from "@/lib/prisma";
import { signInUrl, trainingAccess } from "@/lib/training-access";
import { TRAINING_HEADERS } from "@/lib/trainings";

export const dynamic = "force-dynamic";

function page(status: number, title: string, body: string) {
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><body style="font-family:system-ui,sans-serif;background:#0A0A0A;color:#A5A5AF;display:grid;place-items:center;min-height:100vh;margin:0"><main style="max-width:420px;padding:24px"><h1 style="color:#fff;font-size:22px">${title}</h1><p style="line-height:1.6">${body}</p><p><a style="color:#D4AF37" href="/paintos/trainings">All trainings</a> &nbsp;|&nbsp; <a style="color:#D4AF37" href="/admin/signin">Use a different account</a></p></main></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", Vary: "Cookie", "X-Robots-Tag": "noindex, nofollow" },
  });
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const access = await trainingAccess();
  const training = await prisma.training.findUnique({
    where: { slug },
    select: { html: access.kind === "viewer", publicHtml: true, published: true },
  });
  const visible = training && (training.published || (access.kind === "viewer" && access.admin));

  // Team: the full version. Same URL for everyone; nothing here is cacheable,
  // so a shared cache can never hand the team version to the public.
  if (access.kind === "viewer") {
    if (!visible) return page(404, "Training not found", "This training doesn't exist, or it hasn't been published yet.");
    return new Response(training!.html as string, { status: 200, headers: TRAINING_HEADERS });
  }
  // Everyone else: the public version when there is one.
  if (visible && training!.published && training!.publicHtml) {
    return new Response(training!.publicHtml, { status: 200, headers: TRAINING_HEADERS });
  }
  if (access.kind === "signed-out") {
    return new Response(null, { status: 302, headers: { Location: signInUrl(`/paintos/trainings/${slug}`), "Cache-Control": "private, no-store", Vary: "Cookie" } });
  }
  return page(403, "Not on the list", "This training is for the PaintOS team. Sign in with a GitHub account that has a verified @paintos.com email.");
}
