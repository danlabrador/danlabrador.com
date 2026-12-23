import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Markdown } from "@/lib/markdown";
import { TiptapContent } from "@/lib/tiptap/render";
import { formatDate } from "@/lib/format";
import { getNow, getNowBodyJson } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

// Hidden until there is real content. To bring it back, set this to true and
// add the /now link to NAV_LINKS in src/lib/nav.ts.
const PUBLISHED: boolean = false;

export const metadata: Metadata = pageMetadata({
  title: "What Dan Labrador Is Working On Now",
  description: "What I'm focused on right now.",
  path: "/now",
  // Placeholder content. Remove noindex and add /now to sitemap.ts once it's written.
  noindex: true,
});

export default async function NowPage() {
  if (!PUBLISHED) notFound();

  const [now, nowBodyJson] = await Promise.all([getNow(), getNowBodyJson()]);
  return (
    <Container className="py-20">
      <header className="max-w-2xl">
        <p className="mb-3 text-sm text-muted-foreground">
          Last updated {formatDate(now.updatedAt)}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">Now</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          A snapshot of what I&rsquo;m spending my time on. Inspired by{" "}
          <a
            href="https://sive.rs/nowff"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground"
          >
            Derek Sivers
          </a>
          .
        </p>
      </header>

      <section className="mt-10 max-w-2xl">
        {nowBodyJson ? (
          <TiptapContent json={nowBodyJson} />
        ) : (
          <Markdown>{now.bodyMarkdown}</Markdown>
        )}
      </section>
    </Container>
  );
}
