import { getAbout, getContactLinks, getSkills } from "@/lib/content";
import { PERSON_ID, SITE_NAME, SITE_URL } from "@/lib/seo";

/** schema.org Person built only from content already published on the site. */
export async function personSchema() {
  const [about, links, skills] = await Promise.all([
    getAbout(),
    getContactLinks(),
    getSkills(),
  ]);
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: SITE_NAME,
    url: SITE_URL,
    jobTitle: about.heroHeadline.replace(/\.$/, ""),
    description: about.heroSubheadline,
    sameAs: links.map((l) => l.url).filter((u) => u.startsWith("http")),
    knowsAbout: skills.map((s) => s.label),
  };
}
