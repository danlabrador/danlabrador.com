import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Clock } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Markdown } from "@/lib/markdown";
import { TiptapContent } from "@/lib/tiptap/render";
import { TableOfContents } from "@/components/toc";
import { ShareButtons } from "@/components/share-buttons";
import { NewsletterForm } from "@/components/newsletter-form";
import { extractToc, extractTocFromTiptap } from "@/lib/toc";
import { formatDate } from "@/lib/format";
import { getPostBySlug } from "@/lib/content";
import { seedPublishedPosts } from "@/lib/content-seed";
import { breadcrumbs, clip, ogImage, pageMetadata, PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";

export async function generateStaticParams() {
  return seedPublishedPosts().map((p) => ({ slug: p.slug }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};
  return pageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    image: ogImage(post.title, "Blog", `${post.readingTimeMinutes} min read`),
    article: { publishedTime: post.publishedAt, tags: post.tags },
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const toc = post.bodyJson
    ? extractTocFromTiptap(post.bodyJson)
    : post.bodyMarkdown
      ? extractToc(post.bodyMarkdown)
      : [];
  const canonical = `${SITE_URL}/blog/${post.slug}`;

  return (
    <Container className="py-16">
      <JsonLd
        graph={[
          {
            "@type": "BlogPosting",
            headline: post.title,
            description: post.excerpt ? clip(post.excerpt) : undefined,
            image: ogImage(post.title, "Blog"),
            datePublished: post.publishedAt,
            keywords: post.tags,
            url: canonical,
            mainEntityOfPage: canonical,
            author: { "@type": "Person", "@id": PERSON_ID, name: SITE_NAME, url: `${SITE_URL}/about` },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Blog", path: "/blog" },
            { name: post.title, path: `/blog/${post.slug}` },
          ]),
        ]}
      />
      <Link
        href="/blog"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All posts
      </Link>

      <article
        className={
          toc.length > 0
            ? "mt-8 grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_180px]"
            : "mt-8"
        }
      >
        <div>
          <header className="max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {post.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
              {post.publishedAt && (
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              )}
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3" /> {post.readingTimeMinutes} min read
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog/tag/${tag}`}
                  className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground hover:decoration-brand"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </header>

          <section className="mt-10 max-w-2xl">
            {post.bodyJson ? (
              <TiptapContent json={post.bodyJson} />
            ) : (
              <Markdown>{post.bodyMarkdown ?? ""}</Markdown>
            )}
          </section>

          <footer className="mt-16 max-w-2xl border-t border-border/60 pt-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Enjoyed this? Share it.
              </p>
              <ShareButtons url={canonical} title={post.title} />
            </div>
            <div className="mt-8 rounded-lg border border-border/60 bg-card/40 p-5">
              <p className="text-sm font-semibold">Get the next one in your inbox.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Occasional notes, no spam.
              </p>
              <div className="mt-4">
                <NewsletterForm />
              </div>
            </div>
          </footer>
        </div>

        {toc.length > 0 && (
          <aside className="hidden lg:block">
            <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
              <TableOfContents items={toc} />
            </div>
          </aside>
        )}
      </article>
    </Container>
  );
}
