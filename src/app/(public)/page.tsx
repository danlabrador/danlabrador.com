import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/layout/container";
import { SectionHeader } from "@/components/section-header";
import { ProjectRow } from "@/components/project-row";
import { PostCard } from "@/components/post-card";
import { SkillGroups } from "@/components/skill-groups";
import {
  getAbout,
  getFeaturedProjects,
  getPublishedPosts,
  getSkills,
} from "@/lib/content";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { JsonLd } from "@/components/json-ld";
import { personSchema } from "@/lib/person";
import { ogImage, pageMetadata, PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Dan Labrador — Analytics Engineer (Python, SQL, BigQuery)",
  description:
    "Dan Labrador is an analytics engineer who builds Python and SQL data pipelines, BigQuery models, dashboards, and internal tools for business teams.",
  path: "/",
  image: ogImage("Analytics engineer."),
});

export default async function HomePage() {
  const [about, projects, skills, allPosts, person] = await Promise.all([
    getAbout(),
    getFeaturedProjects(),
    getSkills(),
    getPublishedPosts(),
    personSchema(),
  ]);
  const posts = allPosts.slice(0, 4);

  return (
    <Container className="py-20 sm:py-28">
      <JsonLd
        graph={[
          person,
          {
            "@type": "WebSite",
            "@id": `${SITE_URL}/#website`,
            name: SITE_NAME,
            url: SITE_URL,
            publisher: { "@id": PERSON_ID },
          },
        ]}
      />
      <section>
        <h1 className="text-5xl leading-[1.05] font-semibold sm:text-7xl">
          Dan Labrador
          <span className="mt-2 block text-3xl leading-tight text-brand-text sm:text-5xl">
            {about.heroHeadline}
          </span>
        </h1>
        {about.heroSubheadline && (
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">
            {about.heroSubheadline}
          </p>
        )}
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            href="/contact"
            className={cn(
              buttonVariants(),
              "h-11 bg-brand px-5 text-base text-brand-foreground hover:bg-brand/85",
            )}
          >
            Get in touch <ArrowRight className="ml-1 size-4" />
          </Link>
          <Link
            href="/about"
            className="py-2 font-medium underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-brand"
          >
            More about me
          </Link>
          <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <span aria-hidden className="inline-block size-2 rounded-full bg-emerald-500" />
            Available for new work
          </p>
        </div>
      </section>

      <section className="mt-24 sm:mt-32">
        <SectionHeader title="Selected work" href="/projects" hrefLabel="All projects" />
        <ul className="divide-y divide-border">
          {projects.map((project) => (
            <ProjectRow key={project.id} project={project} />
          ))}
        </ul>
      </section>

      <section className="mt-20">
        <SectionHeader title="Skills" />
        <div className="pt-3">
          <SkillGroups skills={skills} />
        </div>
      </section>

      {posts.length > 0 && (
        <section className="mt-20">
          <SectionHeader title="Writing" href="/blog" hrefLabel="All posts" />
          <div className="divide-y divide-border/60">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
    </Container>
  );
}
