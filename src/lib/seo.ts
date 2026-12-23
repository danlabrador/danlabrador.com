import type { Metadata } from "next";

/** Canonical origin. Previews deliberately point at production, never at themselves. */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
  (process.env.NODE_ENV === "production"
    ? "https://danlabrador.com"
    : "http://localhost:3000");

export const SITE_NAME = "Dan Labrador";

/** True on Vercel previews (staging), which must stay out of search results. */
export const IS_PREVIEW =
  !!process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production";

/** Trim to a search-snippet length on a word boundary. */
export function clip(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[\s,;:.–—-]+$/, "")}…`;
}

export function ogImage(title: string, kicker = "danlabrador.com", meta?: string): string {
  const params = new URLSearchParams({ title, kicker });
  if (meta) params.set("meta", meta);
  return `${SITE_URL}/api/og?${params}`;
}

type PageMeta = {
  /** Full <title>, used as written (no suffix is added). */
  title: string;
  description?: string;
  path: string;
  image?: string;
  article?: { publishedTime?: string; tags?: string[] };
  /** Keep the page out of search results but let crawlers follow its links. */
  noindex?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  image = ogImage(title),
  article,
  noindex,
}: PageMeta): Metadata {
  const desc = description ? clip(description) : undefined;
  const url = `${SITE_URL}${path}`;
  const shared = { siteName: SITE_NAME, locale: "en_US", title, description: desc, url };
  const images = [{ url: image, width: 1200, height: 630, alt: title }];

  return {
    title: { absolute: title },
    description: desc,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": `${SITE_URL}/rss.xml` },
    },
    openGraph: article
      ? { ...shared, images, type: "article", authors: [`${SITE_URL}/about`], ...article }
      : { ...shared, images, type: "website" },
    twitter: { card: "summary_large_image", creator: "@danlabrador", title, description: desc, images: [image] },
    ...(noindex || IS_PREVIEW
      ? { robots: { index: false, follow: !IS_PREVIEW } }
      : {}),
  };
}

export const PERSON_ID = `${SITE_URL}/#person`;

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}
