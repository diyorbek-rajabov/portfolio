import { Mail, Send } from "lucide-react";

import { GithubIcon, InstagramIcon, XIcon } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/api";

export function socialItems(profile: Profile) {
  return [
    profile.github_url && { label: "GitHub", href: profile.github_url, Icon: GithubIcon },
    profile.instagram_url && { label: "Instagram", href: profile.instagram_url, Icon: InstagramIcon },
    profile.telegram_url && { label: "Telegram", href: profile.telegram_url, Icon: Send },
    profile.twitter_url && { label: "X", href: profile.twitter_url, Icon: XIcon },
    profile.email && { label: "Email", href: `mailto:${profile.email}`, Icon: Mail },
  ].filter(Boolean) as { label: string; href: string; Icon: React.ComponentType<{ className?: string }> }[];
}

export function SocialLinks({ profile, className }: { profile: Profile; className?: string }) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {socialItems(profile).map(({ label, href, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith("mailto:") ? undefined : "_blank"}
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="flex size-9 items-center justify-center rounded-[9px] border border-line text-muted transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent"
          >
            <Icon className="size-[15px]" />
          </a>
        </li>
      ))}
    </ul>
  );
}
