import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/content-types";

/** Full-width project entry. Leads with the outcome, not the stack. */
export function ProjectRow({
  project,
  headingLevel: Heading = "h3",
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
}) {
  return (
    <li>
      <Link
        href={`/projects/${project.slug}`}
        className="group grid gap-x-10 gap-y-2 py-7 sm:grid-cols-[2fr_3fr]"
      >
        <Heading className="text-lg leading-snug font-semibold text-foreground underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-brand">
          {project.title}
          <ArrowUpRight
            aria-hidden
            className="ml-1 inline size-4 text-muted-foreground transition-colors group-hover:text-foreground"
          />
        </Heading>
        <div>
          <p className="leading-relaxed text-pretty text-foreground/85">
            {project.description || project.tagline}
          </p>
          {project.techTags.length > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              {project.techTags.slice(0, 5).join(", ")}
            </p>
          )}
        </div>
      </Link>
    </li>
  );
}
