"use client";

import { ArrowLeft, CheckCheck, Inbox, Loader2, Mail, MailOpen, Reply, Search, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader, useAdmin } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/Modal";
import { Button } from "@/components/ui/Button";
import { useAdminList } from "@/hooks/useAdminList";
import { adminApi, errorMessage } from "@/lib/admin/client";
import { cn, formatDateTime, timeAgo } from "@/lib/utils";
import type { ContactMessage } from "@/types/api";

const FILTERS = [
  { value: "", label: "All" },
  { value: "false", label: "Unread" },
  { value: "true", label: "Read" },
];

export default function MessagesPage() {
  const { refreshUnread } = useAdmin();
  const [filter, setFilter] = useState("");
  const { items, setItems, loading, error, reload, search, setSearch } = useAdminList<ContactMessage>("admin/messages/", {
    is_read: filter || undefined,
  });
  // `?open=<id>` (from the dashboard) preselects a message
  const [selectedId, setSelectedId] = useState<number | null>(() =>
    typeof window === "undefined" ? null : Number(new URLSearchParams(window.location.search).get("open")) || null,
  );
  const [deleting, setDeleting] = useState<ContactMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const selected = items.find((m) => m.id === selectedId) ?? null;

  const setRead = async (message: ContactMessage, isRead: boolean, silent = false) => {
    setItems((prev) => prev.map((m) => (m.id === message.id ? { ...m, is_read: isRead } : m)));
    try {
      await adminApi.patch(`admin/messages/${message.id}/`, { is_read: isRead });
      refreshUnread();
      if (!silent) toast.success(isRead ? "Marked as read" : "Marked as unread");
    } catch (err) {
      toast.error(errorMessage(err));
      await reload();
    }
  };

  const open = (message: ContactMessage) => {
    setSelectedId(message.id);
    if (!message.is_read) void setRead(message, true, true);
  };

  const markAll = async () => {
    setBusy(true);
    try {
      const { updated } = await adminApi.post<{ updated: number }>("admin/messages/mark-all-read/");
      toast.success(`${updated} message(s) marked as read`);
      refreshUnread();
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await adminApi.delete(`admin/messages/${deleting.id}/`);
      toast.success("Message deleted");
      if (selectedId === deleting.id) setSelectedId(null);
      setDeleting(null);
      refreshUnread();
      await reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const unreadCount = items.filter((m) => !m.is_read).length;

  return (
    <div>
      <PageHeader
        title="Messages"
        description="Messages sent through the contact form."
        actions={
          <Button variant="outline" onClick={markAll} disabled={busy || unreadCount === 0} icon={<CheckCheck className="size-4" />}>
            Mark all read
          </Button>
        }
      />

      <div className="grid overflow-hidden rounded-[14px] border border-line bg-card lg:h-[calc(100dvh-230px)] lg:min-h-[520px] lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* list */}
        <div className={cn("flex min-h-0 flex-col border-line lg:border-r", selected && "hidden lg:flex")}>
          <div className="space-y-3 border-b border-line p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages..."
                aria-label="Search messages"
                className="field !py-2 !pl-9"
              />
            </div>
            <div className="flex gap-1 rounded-[10px] border border-line p-1" role="tablist" aria-label="Filter">
              {FILTERS.map((f) => (
                <button
                  key={f.label}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.value}
                  onClick={() => setFilter(f.value)}
                  className={cn(
                    "h-7 flex-1 rounded-[7px] font-mono text-[11px] uppercase tracking-[0.08em] transition-colors",
                    filter === f.value ? "bg-white/[0.08] text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
          <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
            {loading && items.length === 0 &&
              Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="space-y-2 p-4">
                  <div className="h-3.5 w-1/2 animate-pulse rounded bg-white/[0.05]" />
                  <div className="h-3 w-3/4 animate-pulse rounded bg-white/[0.04]" />
                </li>
              ))}
            {error && <li className="p-6 text-center text-[13px] text-danger">{error}</li>}
            {!loading && !error && items.length === 0 && (
              <li className="flex flex-col items-center gap-2 p-12 text-center text-[13px] text-muted">
                <Inbox className="size-6 text-subtle" strokeWidth={1.5} />
                {search ? "No messages match your search." : "No messages yet."}
              </li>
            )}
            {items.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => open(m)}
                  className={cn(
                    "relative flex w-full gap-3 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.025]",
                    selectedId === m.id && "bg-white/[0.04]",
                  )}
                >
                  {selectedId === m.id && <span className="absolute inset-y-0 left-0 w-0.5 bg-accent" />}
                  <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", m.is_read ? "bg-transparent" : "bg-accent")} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className={cn("truncate text-[13.5px]", !m.is_read && "font-semibold")}>{m.name}</span>
                      <span className="shrink-0 font-mono text-[10.5px] text-subtle">{timeAgo(m.created_at)}</span>
                    </span>
                    <span className={cn("block truncate text-[12.5px]", m.is_read ? "text-muted" : "text-fg/90")}>{m.subject}</span>
                    <span className="block truncate text-[12px] text-subtle">{m.message}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* detail */}
        <div className={cn("min-h-[420px] flex-col lg:flex", selected ? "flex" : "hidden")}>
          {selected ? (
            <>
              <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="mr-auto flex items-center gap-1.5 text-[13px] text-muted hover:text-fg lg:hidden"
                >
                  <ArrowLeft className="size-4" /> Back
                </button>
                <div className="ml-auto flex gap-1.5">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[8px] bg-accent px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#03110d]"
                  >
                    <Reply className="size-3.5" /> Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => setRead(selected, !selected.is_read)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[8px] border border-line px-3 font-mono text-[11px] uppercase tracking-[0.08em] text-muted hover:text-fg"
                  >
                    {selected.is_read ? <Mail className="size-3.5" /> : <MailOpen className="size-3.5" />}
                    {selected.is_read ? "Mark unread" : "Mark read"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(selected)}
                    aria-label="Delete message"
                    className="inline-flex size-8 items-center justify-center rounded-[8px] border border-line text-muted hover:border-danger/40 hover:text-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
              <article className="flex-1 overflow-y-auto p-6 md:p-8">
                <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{selected.subject}</h2>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line pb-5 text-[13px]">
                  <span className="font-medium">{selected.name}</span>
                  <a href={`mailto:${selected.email}`} className="text-accent hover:underline">
                    {selected.email}
                  </a>
                  <span className="font-mono text-[11px] text-subtle">{formatDateTime(selected.created_at)}</span>
                  {selected.language && (
                    <span className="rounded border border-line px-1.5 font-mono text-[10px] uppercase text-muted">{selected.language}</span>
                  )}
                </div>
                <p className="mt-6 whitespace-pre-wrap break-words text-[15px] leading-[1.75] text-fg/85">{selected.message}</p>
              </article>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 text-[13px] text-muted">
              {loading ? <Loader2 className="size-5 animate-spin" /> : <Mail className="size-6 text-subtle" strokeWidth={1.5} />}
              Select a message to read it.
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={deleting !== null}
        onClose={() => !busy && setDeleting(null)}
        onConfirm={remove}
        busy={busy}
        title="Delete message?"
        message={`The message from ${deleting?.name ?? ""} will be permanently deleted.`}
      />
    </div>
  );
}
