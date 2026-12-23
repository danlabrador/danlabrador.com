import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="py-20 sm:py-28">
          <h1 className="text-4xl font-semibold sm:text-5xl">Page not found</h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            That link is broken or the page has moved.
          </p>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 font-medium">
            {[
              ["/", "Home"],
              ["/projects", "Projects"],
              ["/blog", "Blog"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="py-2 underline decoration-border decoration-2 underline-offset-4 transition-colors hover:decoration-brand"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
