import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: ReactNode;
  lead?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeading({ index, label, title, lead, action, className }: SectionHeadingProps) {
  return (
    <div className={cn("mb-10 flex flex-col gap-6 md:mb-12 2xl:mb-16 md:flex-row md:items-end md:justify-between", className)}>
      <Reveal className="max-w-2xl">
        <p className="label-mono mb-5 flex items-center gap-3">
          <span className="text-accent">{"//"}</span>
          <span className="text-accent">{index}</span>
          <span className="h-px w-8 bg-line-strong" aria-hidden />
          <span>{label}</span>
        </p>
        <h2 className="text-balance text-[clamp(1.9rem,min(4vw,7.5vh),3.5rem)] font-semibold leading-[1.02] tracking-[-0.035em]">
          {title}
        </h2>
        {lead && <p className="mt-5 max-w-xl text-pretty text-[15px] leading-relaxed text-muted md:text-base">{lead}</p>}
      </Reveal>
      {action && <Reveal delay={0.15}>{action}</Reveal>}
    </div>
  );
}
