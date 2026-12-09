"use client";

import { ExternalLink, Eye, EyeOff, Star } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import type { FieldDef } from "@/components/admin/fields";
import { ResourceManager } from "@/components/admin/ResourceManager";
import { TechIcon } from "@/components/ui/TechIcon";
import { adminApi, errorMessage } from "@/lib/admin/client";
import { cn } from "@/lib/utils";
import type { AdminProject, Technology } from "@/types/api";

const techFields: FieldDef[] = [
  { name: "name", label: "Name", type: "text", required: true },
  {
    name: "icon",
    label: "Logo (Simple Icons slug)",
    type: "text",
    placeholder: "nextdotjs",
    help: "Find slugs at simpleicons.org.",
  },
];

function Toggle({
  active,
  onClick,
  label,
  icon,
  activeClass,
}: {
  active: boolean;
  onClick: () => Promise<void>;
  label: string;
  icon: React.ReactNode;
  activeClass: string;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={active}
      onClick={async () => {
        setBusy(true);
        await onClick();
        setBusy(false);
      }}
      className={cn(
        "inline-flex h-7 items-center gap-1.5 rounded-md border px-2 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors disabled:opacity-50",
        active ? activeClass : "border-line text-subtle hover:border-line-strong hover:text-muted",
      )}
    >
      {icon}
      {label}
    </button>
  );
}

export default function ProjectsAdminPage() {
  const patch = async (project: AdminProject, data: Partial<AdminProject>, reload: () => Promise<void>, message: string) => {
    try {
      await adminApi.patch(`admin/projects/${project.id}/`, data);
      toast.success(message);
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div className="space-y-14">
      <ResourceManager<AdminProject>
        title="Projects"
        description="Case studies shown in the Selected Projects section."
        endpoint="admin/projects"
        entity="Project"
        fields={[]}
        orderable
        createHref="/admin/projects/new"
        editHref={(p) => `/admin/projects/${p.id}`}
        labelOf={(p) => p.title_en}
        filters={[
          { param: "is_published", label: "Status", options: [{ value: "true", label: "Published" }, { value: "false", label: "Draft" }] },
          { param: "is_featured", label: "Featured", options: [{ value: "true", label: "Featured" }, { value: "false", label: "Regular" }] },
        ]}
        columns={[
          {
            header: "Project",
            cell: (p) => (
              <div className="flex items-center gap-3">
                <span className="relative block h-10 w-16 shrink-0 overflow-hidden rounded-md border border-line bg-bg">
                  {p.cover_image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- admin thumbnail
                    <img src={p.cover_image} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="flex size-full items-center justify-center font-mono text-[10px] text-subtle">
                      {p.title_en.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.title_en}</p>
                  <p className="truncate font-mono text-[11px] text-subtle">/{p.slug}</p>
                </div>
              </div>
            ),
          },
          {
            header: "Stack",
            cell: (p) => (
              <div className="flex -space-x-1">
                {p.technologies.slice(0, 5).map((t) => (
                  <span
                    key={t.id}
                    title={t.name}
                    className="flex size-6 items-center justify-center rounded-full border border-line bg-bg"
                  >
                    <TechIcon icon={t.icon} name={t.name} className="size-3" />
                  </span>
                ))}
              </div>
            ),
          },
          {
            header: "Visibility",
            cell: (p, { reload }) => (
              <div className="flex flex-wrap gap-1.5">
                <Toggle
                  active={p.is_published}
                  label={p.is_published ? "Published" : "Draft"}
                  icon={p.is_published ? <Eye className="size-3" /> : <EyeOff className="size-3" />}
                  activeClass="border-accent/40 bg-accent/10 text-accent"
                  onClick={() =>
                    patch(p, { is_published: !p.is_published }, reload, p.is_published ? "Project unpublished" : "Project published")
                  }
                />
                <Toggle
                  active={p.is_featured}
                  label="Featured"
                  icon={<Star className={cn("size-3", p.is_featured && "fill-current")} />}
                  activeClass="border-warning/40 bg-warning/10 text-warning"
                  onClick={() => patch(p, { is_featured: !p.is_featured }, reload, "Featured flag updated")}
                />
              </div>
            ),
          },
          {
            header: "Links",
            cell: (p) =>
              p.is_published ? (
                <a
                  href={`/#project-${p.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[12px] text-muted hover:text-accent"
                >
                  <ExternalLink className="size-3" /> View
                </a>
              ) : (
                <span className="text-[12px] text-subtle">—</span>
              ),
          },
        ]}
      />

      <ResourceManager<Technology>
        embedded
        title="Technologies"
        description="Reusable technology tags attached to projects."
        endpoint="admin/technologies"
        entity="Technology"
        fields={techFields}
        modalSize="md"
        labelOf={(t) => t.name}
        columns={[
          {
            header: "Technology",
            cell: (t) => (
              <span className="flex items-center gap-2.5">
                <TechIcon icon={t.icon} name={t.name} /> {t.name}
              </span>
            ),
          },
          { header: "Icon slug", cell: (t) => <span className="font-mono text-[12px] text-muted">{t.icon || "—"}</span> },
        ]}
      />
    </div>
  );
}
