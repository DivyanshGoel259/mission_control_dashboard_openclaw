"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home } from "lucide-react";

const routeLabels: Record<string, string> = {
  dashboard: "Mission Control",
  hierarchy: "Hierarchy",
  agents: "Agents",
  new: "New",
  communications: "Communications",
  channels: "Channels",
  direct: "Direct",
  tasks: "Tasks",
  workflows: "Workflows",
  analytics: "Analytics",
  costs: "Costs",
  performance: "Performance",
  models: "Models",
  teams: "Teams",
  logs: "Logs",
  command: "Command Center",
  settings: "Settings",
  profile: "Profile",
  "api-keys": "API Keys",
  config: "Configuration",
  stats: "Statistics",
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length <= 1) return null;

  return (
    <nav className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
      <Link href="/dashboard" className="hover:text-[var(--foreground)] transition-colors">
        <Home className="h-3.5 w-3.5" />
      </Link>
      {segments.map((segment, i) => {
        const href = "/" + segments.slice(0, i + 1).join("/");
        const isLast = i === segments.length - 1;
        const label = routeLabels[segment] || segment;

        return (
          <span key={href} className="flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            {isLast ? (
              <span className="font-medium text-[var(--foreground)]">{label}</span>
            ) : (
              <Link href={href} className="hover:text-[var(--foreground)] transition-colors">
                {label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
