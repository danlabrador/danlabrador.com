import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { ProjectRow } from "@/components/project-row";
import { getAllProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Data Engineering & Analytics Projects — Dan Labrador",
  description:
    "Projects by Dan Labrador: Python libraries, BigQuery data pipelines, SQL data models, analytics dashboards, and full-stack web apps.",
  path: "/projects",
});

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <Container className="py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">
          Things I&rsquo;ve built.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          A mix of small libraries, internal tools, and analytics work. Not
          everything is public.
        </p>
      </header>

      <ul className="mt-10 divide-y divide-border border-t border-border">
        {projects.map((project) => (
          <ProjectRow key={project.id} project={project} headingLevel="h2" />
        ))}
      </ul>
    </Container>
  );
}
