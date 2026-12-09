"use client";

import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { adminApi, ApiError, errorMessage } from "@/lib/admin/client";
import { MAX_UPLOAD_MB } from "@/lib/config";
import { slugify } from "@/lib/utils";
import type { AdminProject, ProjectImage, Technology } from "@/types/api";

import type { FieldDef } from "./fields";
import { ConfirmDialog } from "./Modal";
import { FormGrid, initialValues, saveResource, validate, type Errors, type Values } from "./ResourceForm";

const basics: FieldDef[] = [
  { name: "title", label: "Title", type: "text", bilingual: true, required: true },
  { name: "slug", label: "URL slug", type: "text", required: true, help: "Anchor on the home page: /#project-<slug>. Auto-filled from the English title." },
  { name: "year", label: "Year", type: "number" },
  { name: "category", label: "Category", type: "text", bilingual: true, placeholder: "Finance platform" },
  { name: "summary", label: "Short description", type: "textarea", bilingual: true, rows: 3 },
];

const caseStudy: FieldDef[] = [
  {
    name: "features",
    label: "Key features",
    type: "textarea",
    bilingual: true,
    rows: 5,
    help: "One feature per line. The first 4 are shown as a checklist on the project card.",
  },
];

const linkFields = (technologies: Technology[]): FieldDef[] => [
  { name: "live_url", label: "Live demo URL", type: "url", placeholder: "https://" },
  { name: "github_url", label: "GitHub URL", type: "url", placeholder: "https://github.com/..." },
  { name: "cover_image", label: "Cover image", type: "image", span: 2 },
  {
    name: "technology_ids",
    label: "Technologies",
    type: "multiselect",
    options: technologies.map((t) => ({ value: t.id, label: t.name })),
    help: "Manage the list under Projects → Technologies.",
  },
];

const publishing: FieldDef[] = [
  { name: "is_published", label: "Published", type: "switch" },
  { name: "is_featured", label: "Featured (larger card)", type: "switch" },
  { name: "order", label: "Display order", type: "number" },
];

function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[14px] border border-line bg-card">
      <header className="border-b border-line px-6 py-4">
        <h2 className="text-[15px] font-semibold">{title}</h2>
        {description && <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>}
      </header>
      <div className="p-6">{children}</div>
    </section>
  );
}

function Gallery({ projectId }: { projectId: number }) {
  const [images, setImages] = useState<ProjectImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(0);
  const [deleting, setDeleting] = useState<ProjectImage | null>(null);

  const fetchImages = useCallback(
    () => adminApi.get<ProjectImage[]>(`admin/project-images/?project=${projectId}`),
    [projectId],
  );

  const load = useCallback(async () => {
    try {
      setImages(await fetchImages());
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }, [fetchImages]);

  useEffect(() => {
    let cancelled = false;
    fetchImages()
      .then((data) => !cancelled && setImages(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err)))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [fetchImages]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).filter((file) => {
      if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
        toast.error(`${file.name} is larger than ${MAX_UPLOAD_MB} MB`);
        return false;
      }
      return true;
    });
    setUploading(list.length);
    let order = images.reduce((max, img) => Math.max(max, img.order), 0);
    for (const file of list) {
      const form = new FormData();
      form.append("project", String(projectId));
      form.append("image", file);
      form.append("order", String(++order));
      try {
        await adminApi.post("admin/project-images/", form);
      } catch (err) {
        toast.error(`${file.name}: ${errorMessage(err)}`);
      }
      setUploading((n) => n - 1);
    }
    toast.success("Gallery updated");
    await load();
  };

  const updateCaption = async (image: ProjectImage, key: "caption_uz" | "caption_en", value: string) => {
    if (image[key] === value) return;
    try {
      await adminApi.patch(`admin/project-images/${image.id}/`, { [key]: value });
      setImages((prev) => prev.map((img) => (img.id === image.id ? { ...img, [key]: value } : img)));
      toast.success("Caption saved");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    setImages(next.map((img, i) => ({ ...img, order: i + 1 })));
    try {
      await Promise.all(next.map((img, i) => adminApi.patch(`admin/project-images/${img.id}/`, { order: i + 1 })));
    } catch (err) {
      toast.error(errorMessage(err));
      await load();
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await adminApi.delete(`admin/project-images/${deleting.id}/`);
      toast.success("Image deleted");
      setDeleting(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <div>
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-line-strong bg-bg/40 px-6 py-8 text-center transition-colors hover:border-accent/50">
        {uploading > 0 ? <Loader2 className="size-6 animate-spin text-accent" /> : <ImagePlus className="size-6 text-subtle" />}
        <span className="text-[13px]">{uploading > 0 ? `Uploading ${uploading}...` : "Add screenshots"}</span>
        <span className="text-[11.5px] text-subtle">Select one or more images · max {MAX_UPLOAD_MB} MB each</span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="sr-only"
          disabled={uploading > 0}
          onChange={(e) => {
            void upload(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {loading ? (
        <div className="mt-4 h-24 animate-pulse rounded-[12px] bg-white/[0.03]" />
      ) : (
        <ul className="mt-4 space-y-3">
          {images.map((img, i) => (
            <li key={img.id} className="flex flex-col gap-3 rounded-[12px] border border-line bg-bg/40 p-3 sm:flex-row">
              {/* eslint-disable-next-line @next/next/no-img-element -- admin preview */}
              <img src={img.image} alt="" className="aspect-[16/10] w-full shrink-0 rounded-md border border-line object-cover sm:w-40" />
              <div className="grid flex-1 gap-2 sm:grid-cols-2">
                {(["caption_uz", "caption_en"] as const).map((key) => (
                  <label key={key} className="flex flex-col gap-1 text-[11px] text-muted">
                    Caption {key.endsWith("uz") ? "UZ" : "EN"}
                    <input
                      defaultValue={img[key]}
                      onBlur={(e) => updateCaption(img, key, e.target.value)}
                      className="field !py-2 text-[13px]"
                    />
                  </label>
                ))}
              </div>
              <div className="flex shrink-0 items-start gap-1 sm:flex-col">
                <button type="button" aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="rounded p-1.5 text-subtle hover:text-fg disabled:opacity-25">
                  <ArrowUp className="size-3.5" />
                </button>
                <button type="button" aria-label="Move down" onClick={() => move(i, 1)} disabled={i === images.length - 1} className="rounded p-1.5 text-subtle hover:text-fg disabled:opacity-25">
                  <ArrowDown className="size-3.5" />
                </button>
                <button type="button" aria-label="Delete image" onClick={() => setDeleting(img)} className="rounded p-1.5 text-subtle hover:text-danger">
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={remove}
        title="Delete image?"
        message="This screenshot will be removed from the project gallery."
      />
    </div>
  );
}

export function ProjectEditor({ id }: { id?: number }) {
  const router = useRouter();
  const [project, setProject] = useState<AdminProject | null>(null);
  const [technologies, setTechnologies] = useState<Technology[]>([]);
  const [values, setValues] = useState<Values | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [loadError, setLoadError] = useState<string | null>(null);

  const links = useMemo(() => linkFields(technologies), [technologies]);
  const allFields = useMemo(() => [...basics, ...caseStudy, ...links, ...publishing], [links]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [techs, existing] = await Promise.all([
          adminApi.get<Technology[]>("admin/technologies/"),
          id ? adminApi.get<AdminProject>(`admin/projects/${id}/`) : Promise.resolve(null),
        ]);
        if (cancelled) return;
        setTechnologies(techs);
        setProject(existing);
        const source = existing
          ? ({ ...existing, technology_ids: existing.technologies.map((t) => t.id) } as unknown as Values)
          : null;
        const nextOrder = existing ? undefined : (await adminApi.get<AdminProject[]>("admin/projects/")).length + 1;
        const fieldsForInit = [...basics, ...caseStudy, ...linkFields(techs), ...publishing];
        setValues(initialValues(fieldsForInit, source, { order: nextOrder, year: new Date().getFullYear() }));
      } catch (err) {
        if (!cancelled) setLoadError(errorMessage(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const onChange = (key: string, value: unknown) => {
    setValues((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title_en" && !slugTouched) next.slug = slugify(String(value));
      return next;
    });
    if (key === "slug") setSlugTouched(true);
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const save = async () => {
    if (!values) return;
    const clientErrors = validate(allFields, values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error("Please fill in the required fields.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveResource<AdminProject>(allFields, values, { collection: "admin/projects", id });
      toast.success(id ? "Project saved" : "Project created");
      if (!id) {
        router.replace(`/admin/projects/${saved.id}`);
      } else {
        setProject(saved);
        setValues((prev) => ({ ...prev, cover_image: saved.cover_image }));
      }
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loadError) {
    return (
      <div className="rounded-[14px] border border-danger/30 bg-danger/10 p-6 text-danger">
        {loadError} — <Link href="/admin/projects" className="underline">back to projects</Link>
      </div>
    );
  }

  if (!values) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-accent" />
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      noValidate
    >
      <div className="sticky top-14 z-10 -mx-4 mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-[#06080b]/90 px-4 py-4 backdrop-blur-xl md:-mx-8 md:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/admin/projects" aria-label="Back to projects" className="flex size-9 items-center justify-center rounded-[9px] border border-line text-muted hover:text-fg">
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold tracking-tight">
              {id ? String(values.title_en || "Untitled project") : "New project"}
            </h1>
            <p className="font-mono text-[11px] text-subtle">{project ? `/#project-${project.slug}` : "Draft — not saved yet"}</p>
          </div>
        </div>
        <div className="flex gap-2">
          {project?.is_published && (
            <a
              href={`/#project-${project.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-[10px] border border-line px-4 font-mono text-[12px] uppercase tracking-[0.1em] text-muted hover:text-accent"
            >
              <ExternalLink className="size-4" /> Preview
            </a>
          )}
          <Button type="submit" disabled={saving} icon={saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}>
            {saving ? "Saving..." : "Save project"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Panel title="Basics" description="Title, category and description shown on the project card.">
            <FormGrid fields={basics} values={values} errors={errors} onChange={onChange} />
          </Panel>
          <Panel title="Key features" description="Optional checklist on the project card.">
            <FormGrid fields={caseStudy} values={values} errors={errors} onChange={onChange} />
          </Panel>
          <Panel title="Screenshots" description="Carousel on the project card (the cover image comes first).">
            {id ? <Gallery projectId={id} /> : <p className="text-[13px] text-muted">Save the project first to upload screenshots.</p>}
          </Panel>
        </div>
        <div className="space-y-6">
          <Panel title="Publishing">
            <FormGrid fields={publishing} values={values} errors={errors} onChange={onChange} single />
          </Panel>
          <Panel title="Media, links & stack">
            <FormGrid fields={links} values={values} errors={errors} onChange={onChange} single />
          </Panel>
        </div>
      </div>
    </form>
  );
}
