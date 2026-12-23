import type { Skill } from "@/lib/content-types";

/** Skills grouped by their admin-set category, in display order. */
export function SkillGroups({ skills }: { skills: Skill[] }) {
  const groups = new Map<string, string[]>();
  for (const skill of skills) {
    const category = skill.category || "Other";
    groups.set(category, [...(groups.get(category) ?? []), skill.label]);
  }

  return (
    <dl className="grid gap-y-5">
      {[...groups].map(([category, labels]) => (
        <div key={category} className="grid gap-x-10 gap-y-1 sm:grid-cols-[2fr_3fr]">
          <dt className="text-muted-foreground">{category}</dt>
          <dd className="leading-relaxed text-foreground">{labels.join(", ")}</dd>
        </div>
      ))}
    </dl>
  );
}
