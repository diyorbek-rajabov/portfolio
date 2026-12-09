"use client";

import { FileText, ImagePlus, Trash2, Upload, X } from "lucide-react";
import { useEffect, useId, useMemo, useState } from "react";

import { DynamicIcon, ICON_NAMES } from "@/components/ui/DynamicIcon";
import { MAX_UPLOAD_MB } from "@/lib/config";
import { cn } from "@/lib/utils";

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "url"
  | "email"
  | "switch"
  | "select"
  | "tags"
  | "icon"
  | "image"
  | "file"
  | "multiselect";

export interface FieldDef {
  name: string;
  label: string;
  type: FieldType;
  /** Renders `<name>_uz` and `<name>_en` side by side. */
  bilingual?: boolean;
  required?: boolean;
  placeholder?: string;
  help?: string;
  rows?: number;
  /** Grid span within a two-column form. */
  span?: 1 | 2;
  options?: { value: string | number; label: string }[];
  accept?: string;
}

/** A value for an upload field: existing URL, a new File, or "" to clear. */
export type FileValue = string | File | null;

export function FieldShell({
  id,
  label,
  required,
  help,
  error,
  badge,
  children,
  className,
}: {
  id?: string;
  label: string;
  required?: boolean;
  help?: string;
  error?: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="flex items-center gap-2 text-[12px] font-medium text-fg/85">
        {badge && (
          <span className="rounded border border-accent/30 bg-accent/10 px-1 font-mono text-[9px] uppercase text-accent">
            {badge}
          </span>
        )}
        {label}
        {required && <span className="text-danger">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-[12px] text-danger" role="alert">
          {error}
        </p>
      ) : (
        help && <p className="text-[11.5px] text-subtle">{help}</p>
      )}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="group flex items-center gap-3 rounded-[10px] border border-line bg-bg/40 px-3.5 py-2.5 text-left text-[13px] transition-colors hover:border-line-strong"
    >
      <span
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full transition-colors",
          checked ? "bg-accent" : "bg-white/15",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-4 rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-[18px]" : "translate-x-0.5",
          )}
        />
      </span>
      {label}
    </button>
  );
}

export function TagsInput({ value, onChange, id }: { value: string[]; onChange: (v: string[]) => void; id?: string }) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length) onChange(Array.from(new Set([...value, ...parts])));
    setDraft("");
  };
  return (
    <div className="field flex min-h-[44px] flex-wrap items-center gap-1.5 !py-2">
      {value.map((tag) => (
        <span key={tag} className="flex items-center gap-1 rounded-md bg-white/[0.07] px-2 py-0.5 font-mono text-[11px]">
          {tag}
          <button
            type="button"
            aria-label={`Remove ${tag}`}
            onClick={() => onChange(value.filter((t) => t !== tag))}
            className="text-muted hover:text-danger"
          >
            <X className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          } else if (e.key === "Backspace" && !draft && value.length) {
            onChange(value.slice(0, -1));
          }
        }}
        onBlur={add}
        placeholder={value.length ? "" : "Type and press Enter"}
        className="min-w-[120px] flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle"
      />
    </div>
  );
}

export function IconPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-11">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={value === name}
          onClick={() => onChange(name)}
          className={cn(
            "flex aspect-square items-center justify-center rounded-lg border transition-colors",
            value === name ? "border-accent bg-accent/15 text-accent" : "border-line text-muted hover:border-line-strong hover:text-fg",
          )}
        >
          <DynamicIcon name={name} className="size-4" />
        </button>
      ))}
    </div>
  );
}

function useObjectUrl(file: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (url && URL.revokeObjectURL(url)), [url]);
  return url;
}

export function UploadInput({
  value,
  onChange,
  kind,
  accept,
  onError,
}: {
  value: FileValue;
  onChange: (v: FileValue) => void;
  kind: "image" | "file";
  accept?: string;
  onError?: (message: string) => void;
}) {
  const inputId = useId();
  const file = value instanceof File ? value : null;
  const objectUrl = useObjectUrl(kind === "image" ? file : null);
  const preview = objectUrl || (typeof value === "string" && value ? value : null);
  const hasValue = Boolean(file || (typeof value === "string" && value));
  const fileName = file?.name || (typeof value === "string" && value ? decodeURIComponent(value.split("/").pop() || "") : "");

  const pick = (selected: File | undefined) => {
    if (!selected) return;
    if (selected.size > MAX_UPLOAD_MB * 1024 * 1024) {
      onError?.(`File is too large (max ${MAX_UPLOAD_MB} MB).`);
      return;
    }
    onChange(selected);
  };

  return (
    <div
      className="flex items-center gap-4 rounded-[12px] border border-dashed border-line-strong bg-bg/40 p-3"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        pick(e.dataTransfer.files?.[0]);
      }}
    >
      <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line bg-card">
        {kind === "image" && preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of arbitrary uploads
          <img src={preview} alt="" className="size-full object-cover" />
        ) : kind === "image" ? (
          <ImagePlus className="size-6 text-subtle" />
        ) : (
          <FileText className={cn("size-6", hasValue ? "text-accent" : "text-subtle")} />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px]">{hasValue ? fileName : "Drop a file here or browse"}</p>
        <p className="mt-0.5 text-[11.5px] text-subtle">
          {kind === "image" ? "JPG, PNG, WebP, AVIF" : "PDF"} · max {MAX_UPLOAD_MB} MB
        </p>
        <div className="mt-2 flex gap-2">
          <label
            htmlFor={inputId}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-line px-2.5 text-[12px] text-fg/85 transition-colors hover:border-accent/50 hover:text-accent"
          >
            <Upload className="size-3.5" /> {hasValue ? "Replace" : "Browse"}
          </label>
          {hasValue && (
            <button
              type="button"
              onClick={() => onChange("")}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-line px-2.5 text-[12px] text-muted transition-colors hover:border-danger/50 hover:text-danger"
            >
              <Trash2 className="size-3.5" /> Remove
            </button>
          )}
        </div>
        <input
          id={inputId}
          type="file"
          accept={accept || (kind === "image" ? "image/jpeg,image/png,image/webp,image/avif,image/gif" : "application/pdf")}
          className="sr-only"
          onChange={(e) => {
            pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
