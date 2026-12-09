"use client";

import { toast } from "sonner";

import { adminApi } from "@/lib/admin/client";
import { cn } from "@/lib/utils";

import {
  FieldShell,
  IconPicker,
  Switch,
  TagsInput,
  UploadInput,
  type FieldDef,
  type FileValue,
} from "./fields";

export type Values = Record<string, unknown>;
export type Errors = Record<string, string>;

const LANGS = ["uz", "en"] as const;

/** Every concrete API key a field definition maps to. */
export function fieldKeys(field: FieldDef): string[] {
  return field.bilingual ? LANGS.map((l) => `${field.name}_${l}`) : [field.name];
}

function emptyFor(field: FieldDef): unknown {
  switch (field.type) {
    case "switch":
      return false;
    case "tags":
    case "multiselect":
      return [];
    case "image":
    case "file":
      return null;
    case "number":
      return "";
    default:
      return "";
  }
}

export function initialValues(fields: FieldDef[], source?: Values | null, defaults: Values = {}): Values {
  const values: Values = {};
  for (const field of fields) {
    for (const key of fieldKeys(field)) {
      const fromSource = source?.[key];
      values[key] = fromSource ?? defaults[key] ?? emptyFor(field);
    }
  }
  return values;
}

export function validate(fields: FieldDef[], values: Values): Errors {
  const errors: Errors = {};
  for (const field of fields) {
    if (!field.required) continue;
    for (const key of fieldKeys(field)) {
      const value = values[key];
      if (value === "" || value === null || value === undefined || (Array.isArray(value) && value.length === 0)) {
        errors[key] = "This field is required.";
      }
    }
  }
  return errors;
}

/**
 * Saves a resource: JSON for regular fields, then a multipart PATCH for any new uploads.
 * `target` is either a collection endpoint (create/update by id) or a singleton endpoint.
 */
export async function saveResource<T extends { id?: number }>(
  fields: FieldDef[],
  values: Values,
  target: { collection: string; id?: number | null } | { singleton: string },
): Promise<T> {
  const json: Values = {};
  const files: Record<string, File> = {};

  for (const field of fields) {
    for (const key of fieldKeys(field)) {
      const value = values[key];
      if (field.type === "image" || field.type === "file") {
        if (value instanceof File) files[key] = value;
        else if (value === "") json[key] = ""; // explicit clear
        continue;
      }
      if (field.type === "number" || field.type === "date") {
        json[key] = value === "" || value === undefined ? null : field.type === "number" ? Number(value) : value;
        continue;
      }
      json[key] = value;
    }
  }

  let result: T;
  let detailPath: string;
  if ("singleton" in target) {
    result = await adminApi.patch<T>(target.singleton, json);
    detailPath = target.singleton;
  } else if (target.id) {
    result = await adminApi.patch<T>(`${target.collection}/${target.id}/`, json);
    detailPath = `${target.collection}/${target.id}/`;
  } else {
    result = await adminApi.post<T>(`${target.collection}/`, json);
    detailPath = `${target.collection}/${result.id}/`;
  }

  if (Object.keys(files).length) {
    const form = new FormData();
    for (const [key, file] of Object.entries(files)) form.append(key, file);
    result = await adminApi.patch<T>(detailPath, form);
  }
  return result;
}

interface FormGridProps {
  fields: FieldDef[];
  values: Values;
  errors: Errors;
  onChange: (key: string, value: unknown) => void;
  className?: string;
  /** One column at every width (e.g. narrow sidebars). */
  single?: boolean;
}

export function FormGrid({ fields, values, errors, onChange, className, single }: FormGridProps) {
  return (
    <div className={cn("grid gap-5", !single && "md:grid-cols-2", className)}>
      {fields.map((field) => {
        if (field.bilingual) {
          return (
            <div key={field.name} className={cn("grid gap-4", !single && "md:col-span-2 md:grid-cols-2")}>
              {LANGS.map((lang) => (
                <SingleField
                  key={lang}
                  field={field}
                  name={`${field.name}_${lang}`}
                  badge={lang}
                  value={values[`${field.name}_${lang}`]}
                  error={errors[`${field.name}_${lang}`]}
                  onChange={onChange}
                />
              ))}
            </div>
          );
        }
        return (
          <SingleField
            key={field.name}
            field={field}
            name={field.name}
            value={values[field.name]}
            error={errors[field.name]}
            onChange={onChange}
            className={
              !single && (field.span === 2 || ["textarea", "tags", "icon", "multiselect"].includes(field.type))
                ? "md:col-span-2"
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

function SingleField({
  field,
  name,
  value,
  error,
  badge,
  onChange,
  className,
}: {
  field: FieldDef;
  name: string;
  value: unknown;
  error?: string;
  badge?: string;
  onChange: (key: string, value: unknown) => void;
  className?: string;
}) {
  const id = `f-${name}`;
  const invalid = error ? true : undefined;
  const common = {
    id,
    "aria-invalid": invalid,
    placeholder: field.placeholder,
    className: "field",
  };

  let control: React.ReactNode;
  switch (field.type) {
    case "textarea":
      control = (
        <textarea
          {...common}
          rows={field.rows ?? 4}
          value={String(value ?? "")}
          onChange={(e) => onChange(name, e.target.value)}
          className="field resize-y leading-relaxed"
        />
      );
      break;
    case "switch":
      return (
        <div className={cn("flex items-end", className)}>
          <Switch id={id} checked={Boolean(value)} onChange={(v) => onChange(name, v)} label={field.label} />
        </div>
      );
    case "select":
      control = (
        <select {...common} value={String(value ?? "")} onChange={(e) => onChange(name, e.target.value)}>
          {!field.required && <option value="">—</option>}
          {field.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      );
      break;
    case "multiselect": {
      const selected = new Set((value as (string | number)[]) ?? []);
      control = (
        <div className="flex flex-wrap gap-1.5">
          {field.options?.map((o) => {
            const on = selected.has(o.value);
            return (
              <button
                key={o.value}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  const next = new Set(selected);
                  if (on) next.delete(o.value);
                  else next.add(o.value);
                  onChange(name, Array.from(next));
                }}
                className={cn(
                  "rounded-md border px-2.5 py-1 font-mono text-[11.5px] transition-colors",
                  on ? "border-accent/60 bg-accent/15 text-accent" : "border-line text-muted hover:border-line-strong hover:text-fg",
                )}
              >
                {o.label}
              </button>
            );
          })}
          {!field.options?.length && <p className="text-[12px] text-subtle">No options yet.</p>}
        </div>
      );
      break;
    }
    case "tags":
      control = <TagsInput id={id} value={(value as string[]) ?? []} onChange={(v) => onChange(name, v)} />;
      break;
    case "icon":
      control = <IconPicker value={String(value ?? "")} onChange={(v) => onChange(name, v)} />;
      break;
    case "image":
    case "file":
      control = (
        <UploadInput
          kind={field.type}
          accept={field.accept}
          value={value as FileValue}
          onChange={(v) => onChange(name, v)}
          onError={(message) => toast.error(message)}
        />
      );
      break;
    default:
      control = (
        <input
          {...common}
          type={field.type === "text" ? "text" : field.type}
          value={String(value ?? "")}
          onChange={(e) => onChange(name, e.target.value)}
          inputMode={field.type === "number" ? "numeric" : undefined}
        />
      );
  }

  return (
    <FieldShell
      id={id}
      label={field.label}
      required={field.required}
      help={field.help}
      error={error}
      badge={badge}
      className={className}
    >
      {control}
    </FieldShell>
  );
}
