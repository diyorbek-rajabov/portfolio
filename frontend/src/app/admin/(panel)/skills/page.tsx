"use client";

import { useMemo } from "react";

import { PageHeader } from "@/components/admin/AdminShell";
import type { FieldDef } from "@/components/admin/fields";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { DynamicIcon } from "@/components/ui/DynamicIcon";
import { TechIcon } from "@/components/ui/TechIcon";
import { useAdminList } from "@/hooks/useAdminList";
import type { Skill, SkillCategory } from "@/types/api";

const categoryFields: FieldDef[] = [
  { name: "name", label: "Name", type: "text", bilingual: true, required: true },
  { name: "slug", label: "Slug", type: "text", required: true, help: "Unique identifier, e.g. 'frontend'." },
  { name: "order", label: "Display order", type: "number" },
  { name: "icon", label: "Icon", type: "icon" },
];

const LEVELS = [
  { value: "core", label: "Core / daily use" },
  { value: "proficient", label: "Proficient" },
  { value: "familiar", label: "Familiar" },
];

export default function SkillsAdminPage() {
  const categories = useAdminList<SkillCategory>("admin/skill-categories/");
  const options = useMemo(
    () => categories.items.map((c) => ({ value: c.id, label: c.name_en })),
    [categories.items],
  );
  const nameOf = (id?: number) => categories.items.find((c) => c.id === id)?.name_en ?? "—";

  const skillFields: FieldDef[] = [
    { name: "name", label: "Name", type: "text", required: true },
    { name: "category", label: "Category", type: "select", required: true, options },
    {
      name: "icon",
      label: "Logo (Simple Icons slug)",
      type: "text",
      placeholder: "react",
      help: "Find slugs at simpleicons.org — e.g. react, django, postgresql.",
    },
    { name: "level", label: "Level", type: "select", required: true, options: LEVELS },
    { name: "order", label: "Display order", type: "number" },
    { name: "is_visible", label: "Visible on site", type: "switch" },
  ];

  return (
    <div>
      <PageHeader title="Skills" description="Technical skills grouped by category. Levels are your own self-assessment." />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <ResourceManager<SkillCategory>
          embedded
          title="Categories"
          endpoint="admin/skill-categories"
          entity="Category"
          fields={categoryFields}
          orderable
          modalSize="lg"
          onChanged={categories.reload}
          labelOf={(c) => c.name_en}
          columns={[
            {
              header: "Category",
              cell: (c) => (
                <div className="flex items-center gap-2.5">
                  <DynamicIcon name={c.icon} className="size-4 text-accent" />
                  <div>
                    <p className="font-medium">{c.name_en}</p>
                    <p className="text-[12px] text-muted">{c.name_uz}</p>
                  </div>
                </div>
              ),
            },
            { header: "Skills", cell: (c) => <span className="font-mono text-[12px] text-muted">{c.skills_count ?? 0}</span> },
          ]}
        />
        <ResourceManager<Skill>
          embedded
          title="Skills"
          endpoint="admin/skills"
          entity="Skill"
          fields={skillFields}
          defaults={{ level: "proficient", is_visible: true, category: options[0]?.value ?? "" }}
          orderable
          reorderableFilters={["category"]}
          onChanged={categories.reload}
          labelOf={(s) => s.name}
          filters={[
            { param: "category", label: "Category", options: options.map((o) => ({ value: String(o.value), label: o.label })) },
            { param: "level", label: "Level", options: LEVELS },
          ]}
          columns={[
            {
              header: "Skill",
              cell: (s) => (
                <span className="flex items-center gap-2.5">
                  <TechIcon icon={s.icon} name={s.name} />
                  <span className={s.is_visible ? "font-medium" : "font-medium text-subtle line-through"}>{s.name}</span>
                </span>
              ),
            },
            { header: "Category", cell: (s) => <span className="text-muted">{nameOf(s.category)}</span> },
            { header: "Level", cell: (s) => <span className="font-mono text-[11px] uppercase text-muted">{s.level}</span> },
          ]}
        />
      </div>
    </div>
  );
}
