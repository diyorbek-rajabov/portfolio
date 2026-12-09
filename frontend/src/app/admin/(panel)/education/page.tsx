"use client";

import type { FieldDef } from "@/components/admin/fields";
import { ResourceManager } from "@/components/admin/ResourceManager";
import type { Education } from "@/types/api";

const fields: FieldDef[] = [
  { name: "institution", label: "Institution", type: "text", required: true },
  { name: "institution_url", label: "Institution website", type: "url", placeholder: "https://" },
  { name: "degree", label: "Degree", type: "text", bilingual: true, required: true },
  { name: "field", label: "Field of study", type: "text", bilingual: true },
  { name: "start_year", label: "Start year", type: "number", required: true },
  { name: "end_year", label: "End year", type: "number", help: "Leave empty if ongoing." },
  { name: "order", label: "Display order", type: "number" },
  { name: "description", label: "Description", type: "textarea", bilingual: true },
];

export default function EducationAdminPage() {
  return (
    <ResourceManager<Education>
      title="Education"
      description="Degrees, courses and certifications shown in the About section."
      endpoint="admin/education"
      entity="Education"
      fields={fields}
      orderable
      labelOf={(e) => `${e.degree_en} — ${e.institution}`}
      columns={[
        {
          header: "Degree",
          cell: (e) => (
            <div>
              <p className="font-medium">{e.degree_en}</p>
              <p className="text-[12px] text-muted">{e.field_en}</p>
            </div>
          ),
        },
        { header: "Institution", cell: (e) => e.institution },
        {
          header: "Years",
          cell: (e) => (
            <span className="font-mono text-[12px] text-muted">
              {e.start_year} — {e.end_year ?? "now"}
            </span>
          ),
        },
      ]}
    />
  );
}
