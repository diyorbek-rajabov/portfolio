"use client";

import type { FieldDef } from "@/components/admin/fields";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { formatMonthYear } from "@/lib/utils";
import type { Experience } from "@/types/api";

const fields: FieldDef[] = [
  { name: "role", label: "Role", type: "text", bilingual: true, required: true },
  { name: "company", label: "Company", type: "text", required: true },
  { name: "company_url", label: "Company website", type: "url", placeholder: "https://" },
  { name: "location", label: "Location", type: "text", bilingual: true },
  { name: "employment_type", label: "Employment type", type: "text", bilingual: true, placeholder: "Full-time" },
  { name: "start_date", label: "Start date", type: "date", required: true },
  { name: "end_date", label: "End date", type: "date", help: "Leave empty for the current position." },
  { name: "is_current", label: "Current position", type: "switch" },
  { name: "order", label: "Timeline order", type: "number" },
  { name: "description", label: "Description", type: "textarea", bilingual: true, rows: 5 },
  { name: "tags", label: "Technology tags", type: "tags" },
];

export default function ExperienceAdminPage() {
  return (
    <ResourceManager<Experience>
      title="Experience"
      description="Your professional timeline — shown in the cosmic timeline section."
      endpoint="admin/experience"
      entity="Experience"
      fields={fields}
      orderable
      labelOf={(e) => `${e.role_en} @ ${e.company}`}
      filters={[{ param: "is_current", label: "Status", options: [{ value: "true", label: "Current" }, { value: "false", label: "Past" }] }]}
      columns={[
        {
          header: "Role",
          cell: (e) => (
            <div>
              <p className="font-medium">{e.role_en}</p>
              <p className="text-[12px] text-muted">{e.role_uz}</p>
            </div>
          ),
        },
        { header: "Company", cell: (e) => e.company },
        {
          header: "Period",
          cell: (e) => (
            <span className="font-mono text-[12px] text-muted">
              {formatMonthYear(e.start_date, "en")} — {e.is_current ? "Present" : formatMonthYear(e.end_date, "en")}
            </span>
          ),
        },
        {
          header: "Status",
          cell: (e) =>
            e.is_current ? (
              <span className="rounded-full bg-accent-2/15 px-2 py-0.5 font-mono text-[10px] uppercase text-accent-2">Current</span>
            ) : (
              <span className="font-mono text-[10px] uppercase text-subtle">Past</span>
            ),
        },
      ]}
    />
  );
}
