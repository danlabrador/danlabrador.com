import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { PostCard } from "@/components/post-card";
import { getAllTags, getPublishedPosts } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Blog — Analytics Engineering, Automation & Tooling | Dan Labrador",
  description:
    "Dan Labrador writes about analytics engineering, testing low-code automations, building internal tools, and turning messy data into useful systems.",
  path: "/blog",
});

export default async function BlogIndex() {
  const [posts, tags] = await Promise.all([getPublishedPosts(), getAllTags()]);

  return (
    <Container className="py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">Writing</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Notes on analytics engineering, tooling, and the craft of turning
          messy data into useful systems.
        </p>
      </header>

      {tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Link
              key={tag}
              href={`/blog/tag/${tag}`}
              className="rounded-full border border-border/60 px-3 py-1 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 divide-y divide-border/60">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} headingLevel="h2" />
        ))}
        {posts.length === 0 && (
          <p className="py-8 text-sm text-muted-foreground">No posts yet.</p>
        )}
      </div>
    </Container>
  );
}
