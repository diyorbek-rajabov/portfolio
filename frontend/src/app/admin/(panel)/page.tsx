"use client";

import {
  Activity,
  ArrowUpRight,
  Briefcase,
  FolderKanban,
  GraduationCap,
  Layers,
  Mail,
  Plus,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { PageHeader, useAdmin } from "@/components/admin/AdminShell";
import { ButtonLink } from "@/components/ui/Button";
import { adminApi, errorMessage } from "@/lib/admin/client";
import { cn, timeAgo } from "@/lib/utils";
import type { DashboardData } from "@/types/api";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  accent,
}: {
  label: string;
  value: number | string;
  hint?: string;
  icon: LucideIcon;
  href: string;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      data-spotlight
      className="spotlight glow-border group relative overflow-hidden rounded-[14px] border border-line bg-card p-5 transition-colors hover:border-line-strong"
    >
      <div className="flex items-start justify-between">
        <span
          className={cn(
            "flex size-9 items-center justify-center rounded-[10px] border",
            accent ? "border-accent/40 bg-accent/10 text-accent" : "border-line bg-bg/50 text-muted",
          )}
        >
          <Icon className="size-4" strokeWidth={1.75} />
        </span>
        <ArrowUpRight className="size-4 text-subtle transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] tabular-nums">{value}</p>
      <p className="mt-1 text-[13px] text-muted">{label}</p>
      {hint && <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.1em] text-subtle">{hint}</p>}
    </Link>
  );
}

const ACTION_STYLE: Record<string, string> = {
  created: "bg-accent/15 text-accent",
  updated: "bg-accent-2/15 text-accent-2",
  deleted: "bg-danger/15 text-danger",
  received: "bg-warning/15 text-warning",
};

export default function DashboardPage() {
  const { user } = useAdmin();
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    adminApi
      .get<DashboardData>("admin/dashboard/")
      .then(setData)
      .catch((err) => setError(errorMessage(err)));
  }, []);

  const stats = data?.stats;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${user.first_name || user.username}`}
        description="Here's what's happening with your portfolio."
        actions={
          <>
            <ButtonLink href="/admin/projects/new" icon={<Plus className="size-4" />}>
              New project
            </ButtonLink>
            <ButtonLink href="/" external variant="outline" arrow>
              View site
            </ButtonLink>
          </>
        }
      />

      {error && <p className="mb-6 rounded-[12px] border border-danger/30 bg-danger/10 p-4 text-danger">{error}</p>}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats ? (
          <>
            <StatCard
              label="Projects"
              value={stats.projects}
              hint={`${stats.published_projects} published`}
              icon={FolderKanban}
              href="/admin/projects"
              accent
            />
            <StatCard
              label="Messages"
              value={stats.messages}
              hint={`${stats.unread_messages} unread`}
              icon={Mail}
              href="/admin/messages"
              accent={stats.unread_messages > 0}
            />
            <StatCard label="Skills" value={stats.skills} icon={Layers} href="/admin/skills" />
            <StatCard label="Experience records" value={stats.experience} icon={Briefcase} href="/admin/experience" />
          </>
        ) : (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[158px] animate-pulse rounded-[14px] border border-line bg-card" />
          ))
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="rounded-[14px] border border-line bg-card">
          <header className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="flex items-center gap-2 text-[15px] font-semibold">
              <Activity className="size-4 text-accent" /> Recent activity
            </h2>
          </header>
          <ul className="divide-y divide-line">
            {!data &&
              Array.from({ length: 5 }).map((_, i) => (
                <li key={i} className="px-5 py-3.5">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-white/[0.05]" />
                </li>
              ))}
            {data?.recent_activity.length === 0 && <li className="px-5 py-10 text-center text-[13px] text-muted">No activity yet.</li>}
            {data?.recent_activity.map((item) => (
              <li key={item.id} className="flex items-center gap-3 px-5 py-3 text-[13px]">
                <span className={cn("rounded px-1.5 py-0.5 font-mono text-[10px] uppercase", ACTION_STYLE[item.action])}>
                  {item.action}
                </span>
                <span className="min-w-0 flex-1 truncate">
                  <span className="text-muted">{item.entity}</span> · {item.label}
                </span>
                <span className="shrink-0 font-mono text-[11px] text-subtle">{timeAgo(item.created_at)}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-[14px] border border-line bg-card">
            <header className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <Mail className="size-4 text-accent" /> Latest messages
              </h2>
              <Link href="/admin/messages" className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted hover:text-accent">
                View all
              </Link>
            </header>
            <ul className="divide-y divide-line">
              {data?.recent_messages.length === 0 && (
                <li className="px-5 py-10 text-center text-[13px] text-muted">No messages yet.</li>
              )}
              {data?.recent_messages.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages?open=${m.id}`} className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-white/[0.02]">
                    <span className={cn("size-2 shrink-0 rounded-full", m.is_read ? "bg-white/15" : "bg-accent")} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-[13px]", !m.is_read && "font-semibold")}>{m.name}</span>
                      <span className="block truncate text-[12px] text-muted">{m.subject}</span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-subtle">{timeAgo(m.created_at)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid grid-cols-2 gap-3">
            {[
              { href: "/admin/education", label: "Education", value: stats?.education, icon: GraduationCap },
              { href: "/admin/services", label: "Services", value: stats?.services, icon: Sparkles },
            ].map(({ href, label, value, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-[12px] border border-line bg-card p-4 transition-colors hover:border-line-strong"
              >
                <Icon className="size-4 text-muted" />
                <span className="text-[13px] text-muted">{label}</span>
                <span className="ml-auto font-mono text-sm tabular-nums">{value ?? "—"}</span>
              </Link>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}
