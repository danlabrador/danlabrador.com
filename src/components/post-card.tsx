import Link from "next/link";
import type { Post } from "@/lib/content-types";
import { formatDate } from "@/lib/format";

export function PostCard({
  post,
  headingLevel: Heading = "h3",
}: {
  post: Post;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex flex-col gap-1.5 py-5"
    >
      <div className="flex flex-col gap-x-4 gap-y-1 sm:flex-row sm:items-baseline sm:justify-between">
        <Heading className="text-lg leading-snug font-medium text-foreground underline decoration-transparent underline-offset-[3px] transition-colors group-hover:decoration-brand">
          {post.title}
        </Heading>
        {post.publishedAt && (
          <time
            dateTime={post.publishedAt}
            className="shrink-0 text-sm tabular-nums text-muted-foreground"
          >
            {formatDate(post.publishedAt)}
          </time>
        )}
      </div>
      {post.excerpt && (
        <p className="line-clamp-2 text-[0.9375rem] leading-relaxed text-muted-foreground">
          {post.excerpt}
        </p>
      )}
    </Link>
  );
}
