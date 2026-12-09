import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-[10px] font-mono text-[12px] uppercase tracking-[0.12em] transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-on-accent font-semibold shadow-[0_0_0_1px_rgba(54,214,176,0.4),0_10px_40px_-12px_rgba(54,214,176,0.6)] hover:shadow-[0_0_0_1px_rgba(54,214,176,0.8),0_14px_50px_-10px_rgba(54,214,176,0.8)] hover:-translate-y-px",
  outline:
    "border border-line-strong bg-white/[0.02] text-fg hover:border-accent/60 hover:bg-accent/[0.06] hover:text-accent",
  ghost: "text-muted hover:text-fg hover:bg-white/[0.04]",
  danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20",
};

const sizes: Record<Size, string> = {
  sm: "h-8 px-3 text-[11px]",
  md: "h-11 px-5",
  lg: "h-12 px-6",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}

function Inner({ arrow, icon, children }: Pick<CommonProps, "arrow" | "icon" | "children">) {
  return (
    <>
      {icon}
      <span>{children}</span>
      {arrow && (
        <span className="relative inline-flex size-4 overflow-hidden" aria-hidden>
          <ArrowUpRight className="absolute size-4 transition-transform duration-300 group-hover/btn:-translate-y-4 group-hover/btn:translate-x-4" />
          <ArrowUpRight className="absolute size-4 -translate-x-4 translate-y-4 transition-transform duration-300 group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
        </span>
      )}
    </>
  );
}

export function Button({
  variant = "primary",
  size = "md",
  arrow,
  icon,
  className,
  children,
  ...props
}: CommonProps & Omit<ComponentProps<"button">, "children">) {
  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      <Inner arrow={arrow} icon={icon}>
        {children}
      </Inner>
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  arrow,
  icon,
  className,
  children,
  href,
  external,
  ...props
}: CommonProps & { href: string; external?: boolean } & Omit<ComponentProps<"a">, "children" | "href">) {
  const classes = cn(base, variants[variant], sizes[size], className);
  if (external || href.startsWith("http") || href.startsWith("mailto:")) {
    return (
      <a
        href={href}
        className={classes}
        target={href.startsWith("mailto:") ? undefined : "_blank"}
        rel="noopener noreferrer"
        {...props}
      >
        <Inner arrow={arrow} icon={icon}>
          {children}
        </Inner>
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      <Inner arrow={arrow} icon={icon}>
        {children}
      </Inner>
    </Link>
  );
}
