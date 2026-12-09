"use client";

import type { FieldDef } from "@/components/admin/fields";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { DynamicIcon } from "@/components/ui/DynamicIcon";
import type { Service } from "@/types/api";

const fields: FieldDef[] = [
  { name: "title", label: "Title", type: "text", bilingual: true, required: true },
  { name: "description", label: "Description", type: "textarea", bilingual: true, rows: 3 },
  { name: "deliverables", label: "Deliverables", type: "textarea", bilingual: true, rows: 3, help: "One item per line." },
  { name: "icon", label: "Icon", type: "icon" },
  { name: "order", label: "Display order", type: "number" },
  { name: "is_active", label: "Visible on site", type: "switch" },
];

export default function ServicesAdminPage() {
  return (
    <ResourceManager<Service>
      title="Services"
      description="What you offer to clients."
      endpoint="admin/services"
      entity="Service"
      fields={fields}
      defaults={{ is_active: true, icon: "code" }}
      orderable
      labelOf={(s) => s.title_en}
      filters={[{ param: "is_active", label: "Visibility", options: [{ value: "true", label: "Visible" }, { value: "false", label: "Hidden" }] }]}
      columns={[
        {
          header: "Service",
          cell: (s) => (
            <div className="flex items-center gap-3">
              <span className="flex size-8 items-center justify-center rounded-lg border border-line text-accent">
                <DynamicIcon name={s.icon} className="size-4" />
              </span>
              <div>
                <p className="font-medium">{s.title_en}</p>
                <p className="text-[12px] text-muted">{s.title_uz}</p>
              </div>
            </div>
          ),
        },
        {
          header: "Description",
          className: "max-w-[340px]",
          cell: (s) => <p className="line-clamp-2 text-[12.5px] text-muted">{s.description_en}</p>,
        },
        {
          header: "Status",
          cell: (s) => (
            <span className={s.is_active ? "font-mono text-[10px] uppercase text-accent" : "font-mono text-[10px] uppercase text-subtle"}>
              {s.is_active ? "Visible" : "Hidden"}
            </span>
          ),
        },
      ]}
    />
  );
}
