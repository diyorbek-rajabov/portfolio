"use client";

import { ArrowDown, ArrowUp, Inbox, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/Button";
import { useAdminList } from "@/hooks/useAdminList";
import { adminApi, ApiError, errorMessage } from "@/lib/admin/client";
import { cn } from "@/lib/utils";

import { PageHeader } from "./AdminShell";
import type { FieldDef } from "./fields";
import { ConfirmDialog, Modal } from "./Modal";
import { FormGrid, initialValues, saveResource, validate, type Errors, type Values } from "./ResourceForm";

export interface Column<T> {
  header: string;
  cell: (item: T, ctx: { reload: () => Promise<void> }) => React.ReactNode;
  className?: string;
}

export interface FilterDef {
  param: string;
  label: string;
  options: { value: string; label: string }[];
}

interface ResourceManagerProps<T> {
  title: string;
  description?: string;
  /** Collection endpoint relative to the API root, e.g. "admin/experience". */
  endpoint: string;
  entity: string;
  fields: FieldDef[];
  columns: Column<T>[];
  labelOf: (item: T) => string;
  defaults?: Values;
  filters?: FilterDef[];
  params?: Record<string, string>;
  orderable?: boolean;
  modalSize?: "md" | "lg" | "xl";
  embedded?: boolean;
  onChanged?: () => void;
  /** Filters under which reordering is still meaningful (e.g. ordering skills within a category). */
  reorderableFilters?: string[];
  /** Navigate to a dedicated editor page instead of opening the modal form. */
  editHref?: (item: T) => string;
  createHref?: string;
}

type Item = { id: number; order?: number };

export function ResourceManager<T extends Item>({
  title,
  description,
  endpoint,
  entity,
  fields,
  columns,
  labelOf,
  defaults,
  filters = [],
  params = {},
  orderable,
  modalSize = "lg",
  embedded,
  onChanged,
  reorderableFilters = [],
  editHref,
  createHref,
}: ResourceManagerProps<T>) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const { items, setItems, loading, error, reload, search, setSearch } = useAdminList<T>(`${endpoint}/`, {
    ...params,
    ...filterValues,
  });

  const [editing, setEditing] = useState<T | null>(null);
  const [creating, setCreating] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<T | null>(null);
  const [busyDelete, setBusyDelete] = useState(false);
  const [reordering, setReordering] = useState(false);

  const open = creating || editing !== null;

  const startCreate = () => {
    const nextOrder = items.reduce((max, item) => Math.max(max, item.order ?? 0), 0) + 1;
    setValues(initialValues(fields, null, { order: nextOrder, ...params, ...defaults }));
    setErrors({});
    setEditing(null);
    setCreating(true);
  };

  const startEdit = (item: T) => {
    setValues(initialValues(fields, item as unknown as Values));
    setErrors({});
    setCreating(false);
    setEditing(item);
  };

  const close = useCallback(() => {
    if (saving) return;
    setCreating(false);
    setEditing(null);
  }, [saving]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const clientErrors = validate(fields, values);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast.error("Please fill in the required fields.");
      return;
    }
    setSaving(true);
    try {
      await saveResource<T>(fields, { ...params, ...values }, { collection: endpoint, id: editing?.id });
      toast.success(editing ? `${entity} updated` : `${entity} created`);
      setCreating(false);
      setEditing(null);
      await reload();
      onChanged?.();
    } catch (err) {
      if (err instanceof ApiError) setErrors(err.fields);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setBusyDelete(true);
    try {
      await adminApi.delete(`${endpoint}/${deleting.id}/`);
      toast.success(`${entity} deleted`);
      setDeleting(null);
      await reload();
      onChanged?.();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyDelete(false);
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    const updates = next
      .map((item, i) => ({ item, order: i + 1 }))
      .filter(({ item, order }) => item.order !== order);
    setItems(next.map((item, i) => ({ ...item, order: i + 1 })));
    setReordering(true);
    try {
      await Promise.all(updates.map(({ item, order }) => adminApi.patch(`${endpoint}/${item.id}/`, { order })));
      toast.success("Order updated");
      onChanged?.();
    } catch (err) {
      toast.error(errorMessage(err));
      await reload();
    } finally {
      setReordering(false);
    }
  };

  const canReorder =
    orderable && !search && Object.entries(filterValues).every(([key, v]) => !v || reorderableFilters.includes(key));

  return (
    <div>
      {embedded ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
            {description && <p className="text-[13px] text-muted">{description}</p>}
          </div>
          <Button size="sm" onClick={startCreate} icon={<Plus className="size-3.5" />}>
            Add
          </Button>
        </div>
      ) : (
        <PageHeader
          title={title}
          description={description}
          actions={
            createHref ? (
              <Link
                href={createHref}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-5 font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-[#03110d] transition-all hover:-translate-y-px"
              >
                <Plus className="size-4" /> New {entity.toLowerCase()}
              </Link>
            ) : (
              <Button onClick={startCreate} icon={<Plus className="size-4" />}>
                New {entity.toLowerCase()}
              </Button>
            )
          }
        />
      )}

      <div className="overflow-hidden rounded-[14px] border border-line bg-card">
        <div className="flex flex-col gap-3 border-b border-line p-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}...`}
              aria-label={`Search ${title}`}
              className="field !py-2 !pl-9"
            />
          </div>
          {filters.map((filter) => (
            <select
              key={filter.param}
              aria-label={filter.label}
              value={filterValues[filter.param] ?? ""}
              onChange={(e) => setFilterValues((prev) => ({ ...prev, [filter.param]: e.target.value }))}
              className="field !w-auto !py-2"
            >
              <option value="">{filter.label}: all</option>
              {filter.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          ))}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead>
              <tr className="border-b border-line font-mono text-[10.5px] uppercase tracking-[0.1em] text-subtle">
                {orderable && <th className="w-16 px-4 py-3 font-normal">#</th>}
                {columns.map((col) => (
                  <th key={col.header} className={cn("px-4 py-3 font-normal", col.className)}>
                    {col.header}
                  </th>
                ))}
                <th className="w-28 px-4 py-3 text-right font-normal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && items.length === 0 ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td colSpan={columns.length + 2} className="px-4 py-4">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.05]" />
                    </td>
                  </tr>
                ))
              ) : error ? (
                <tr>
                  <td colSpan={columns.length + 2} className="px-4 py-12 text-center text-danger">
                    {error}{" "}
                    <button type="button" onClick={() => reload()} className="underline">
                      Retry
                    </button>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} className="px-4 py-14">
                    <div className="flex flex-col items-center gap-2 text-muted">
                      <Inbox className="size-6 text-subtle" strokeWidth={1.5} />
                      <p>{search ? "Nothing matches your search." : `No ${title.toLowerCase()} yet.`}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item, index) => (
                  <tr key={item.id} className="group border-b border-line transition-colors last:border-0 hover:bg-white/[0.02]">
                    {orderable && (
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            aria-label="Move up"
                            disabled={!canReorder || reordering || index === 0}
                            onClick={() => move(index, -1)}
                            className="rounded p-1 text-subtle transition-colors hover:bg-white/5 hover:text-fg disabled:opacity-25"
                          >
                            <ArrowUp className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Move down"
                            disabled={!canReorder || reordering || index === items.length - 1}
                            onClick={() => move(index, 1)}
                            className="rounded p-1 text-subtle transition-colors hover:bg-white/5 hover:text-fg disabled:opacity-25"
                          >
                            <ArrowDown className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.header} className={cn("px-4 py-3 align-middle", col.className)}>
                        {col.cell(item, { reload })}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        {editHref ? (
                          <Link
                            href={editHref(item)}
                            aria-label={`Edit ${labelOf(item)}`}
                            className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-accent"
                          >
                            <Pencil className="size-3.5" />
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            aria-label={`Edit ${labelOf(item)}`}
                            className="rounded-lg p-2 text-muted transition-colors hover:bg-white/5 hover:text-accent"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleting(item)}
                          aria-label={`Delete ${labelOf(item)}`}
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-danger/10 hover:text-danger"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[11px] text-subtle">
          <span>
            {items.length} {items.length === 1 ? "record" : "records"}
          </span>
          {orderable && !canReorder && <span>Clear search & filters to reorder</span>}
          {(loading || reordering) && items.length > 0 && <Loader2 className="size-3.5 animate-spin" />}
        </div>
      </div>

      <Modal
        open={open}
        onClose={close}
        title={editing ? `Edit ${entity.toLowerCase()}` : `New ${entity.toLowerCase()}`}
        description={editing ? labelOf(editing) : undefined}
        size={modalSize}
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={close} disabled={saving}>
              Cancel
            </Button>
            <Button
              size="sm"
              type="submit"
              form="resource-form"
              disabled={saving}
              icon={saving ? <Loader2 className="size-3.5 animate-spin" /> : undefined}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </>
        }
      >
        <form id="resource-form" onSubmit={submit} noValidate>
          <FormGrid
            fields={fields}
            values={values}
            errors={errors}
            onChange={(key, value) => {
              setValues((prev) => ({ ...prev, [key]: value }));
              setErrors((prev) => {
                if (!prev[key]) return prev;
                const next = { ...prev };
                delete next[key];
                return next;
              });
            }}
          />
        </form>
      </Modal>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => !busyDelete && setDeleting(null)}
        onConfirm={confirmDelete}
        busy={busyDelete}
        title={`Delete ${entity.toLowerCase()}?`}
        message={`"${deleting ? labelOf(deleting) : ""}" will be permanently deleted. This cannot be undone.`}
      />
    </div>
  );
}
