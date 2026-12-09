"use client";

import { Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { adminApi, ApiError, errorMessage } from "@/lib/admin/client";

import { PageHeader } from "./AdminShell";
import type { FieldDef } from "./fields";
import { FormGrid, initialValues, saveResource, validate, type Errors, type Values } from "./ResourceForm";

export interface FormSection {
  title: string;
  description?: string;
  fields: FieldDef[];
}

export function SingletonForm({
  title,
  description,
  endpoint,
  sections,
  children,
}: {
  title: string;
  description?: string;
  endpoint: string;
  sections: FormSection[];
  children?: React.ReactNode;
}) {
  const fields = sections.flatMap((s) => s.fields);
  const [values, setValues] = useState<Values | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .get<Values>(endpoint)
      .then((data) => setValues(initialValues(fields, data)))
      .catch((err) => setLoadError(errorMessage(err)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once per endpoint
  }, [endpoint]);

  const onChange = (key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!values) return;
    const clientErrors = validate(fields, values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error("Please fill in the required fields.");
      return;
    }
    setSaving(true);
    try {
      const saved = await saveResource<Values & { id?: number }>(fields, values, { singleton: endpoint });
      setValues(initialValues(fields, saved));
      toast.success("Changes saved");
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader title={title} description={description} />
      {loadError ? (
        <p className="rounded-[14px] border border-danger/30 bg-danger/10 p-5 text-danger">{loadError}</p>
      ) : !values ? (
        <div className="flex min-h-[30vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-accent" />
        </div>
      ) : (
        <form onSubmit={save} noValidate className="space-y-6">
          {sections.map((section) => (
            <section key={section.title} className="rounded-[14px] border border-line bg-card">
              <header className="border-b border-line px-6 py-4">
                <h2 className="text-[15px] font-semibold">{section.title}</h2>
                {section.description && <p className="mt-0.5 text-[12.5px] text-muted">{section.description}</p>}
              </header>
              <div className="p-6">
                <FormGrid fields={section.fields} values={values} errors={errors} onChange={onChange} />
              </div>
            </section>
          ))}
          <div className="sticky bottom-4 z-10 flex justify-end">
            <Button
              type="submit"
              disabled={saving}
              className="shadow-2xl"
              icon={saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            >
              {saving ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      )}
      {children}
    </div>
  );
}
