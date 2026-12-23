import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Markdown } from "@/lib/markdown";
import { TiptapContent } from "@/lib/tiptap/render";
import { JsonLd } from "@/components/json-ld";
import { getAllProjects, getProjectBySlug } from "@/lib/content";
import { breadcrumbs, ogImage, pageMetadata, PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";
import { seedAllProjects } from "@/lib/content-seed";

export async function generateStaticParams() {
  // Use seed data only for prerender scaffolding; live pages will re-render
  // dynamically once the DB has records.
  return seedAllProjects().map((p) => ({ slug: p.slug }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return {};
  return pageMetadata({
    title: `${project.title} — Project by Dan Labrador`,
    description: project.description || project.tagline,
    path: `/projects/${project.slug}`,
    image: ogImage(project.title, "Project"),
  });
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const all = await getAllProjects();
  const index = all.findIndex((p) => p.slug === project.slug);
  const next = all.length > 1 ? all[(index + 1) % all.length] : undefined;

  return (
    <Container className="py-16">
      <JsonLd
        graph={[
          {
            "@type": "CreativeWork",
            name: project.title,
            description: project.description,
            url: `${SITE_URL}/projects/${project.slug}`,
            keywords: project.techTags,
            sameAs: [project.repoUrl, project.liveUrl].filter(Boolean),
            creator: { "@type": "Person", "@id": PERSON_ID, name: SITE_NAME, url: `${SITE_URL}/about` },
          },
          breadcrumbs([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
        ]}
      />
      <Link
        href="/projects"
        className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" /> All projects
      </Link>

      <header className="mt-8 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {project.title}
        </h1>
        {project.tagline && (
          <p className="mt-3 text-lg text-muted-foreground">{project.tagline}</p>
        )}
        {project.techTags.length > 0 && (
          <p className="mt-5 text-muted-foreground">{project.techTags.join(", ")}</p>
        )}
        {(project.repoUrl || project.liveUrl) && (
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium">
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-brand"
              >
                View the code <ExternalLink className="size-3.5" />
              </a>
            )}
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 py-1 underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-brand"
              >
                Visit the live site <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
        )}
      </header>

      <section className="mt-12 max-w-2xl">
        {project.caseStudyBodyJson ? (
          <TiptapContent json={project.caseStudyBodyJson} />
        ) : project.caseStudyMarkdown ? (
          <Markdown>{project.caseStudyMarkdown}</Markdown>
        ) : (
          <p className="text-lg leading-relaxed text-pretty">{project.description}</p>
        )}
      </section>

      {next && (
        <nav aria-label="Next project" className="mt-20 border-t border-border pt-6">
          <Link href={`/projects/${next.slug}`} className="group inline-block py-1">
            <span className="block text-sm text-muted-foreground">Next project</span>
            <span className="mt-1 block text-lg font-semibold underline decoration-transparent decoration-2 underline-offset-4 transition-colors group-hover:decoration-brand">
              {next.title}
            </span>
          </Link>
        </nav>
      )}
    </Container>
  );
}
