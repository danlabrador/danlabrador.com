import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { ContactForm } from "@/components/contact-form";
import { getContactLinks } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Dan Labrador — Analytics Engineer",
  description:
    "Get in touch with Dan Labrador about analytics engineering, data pipelines, dashboards, internal tools, or advisory work.",
  path: "/contact",
});

export default async function ContactPage() {
  const links = await getContactLinks();
  return (
    <Container className="py-20">
      <header className="max-w-2xl">
        <h1 className="text-4xl font-semibold tracking-tight">
          Let&rsquo;s talk.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          For work, questions, or just to say hi. I read every message and
          try to reply within a few days.
        </p>
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {links.map((link) => (
            <li key={link.id}>
              <Link
                href={link.url}
                target={link.url.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="inline-block py-1 underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-brand"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <ContactForm />
    </Container>
  );
}
