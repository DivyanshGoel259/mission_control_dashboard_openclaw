"use client";

import { cn } from "@/lib/utils";

export type AgentStatusType =
  | "ACTIVE"
  | "IDLE"
  | "BUSY"
  | "ERROR"
  | "OFFLINE"
  | "MAINTENANCE";

const statusConfig: Record<
  AgentStatusType,
  { label: string; dotColor: string; textColor: string; bgColor: string }
> = {
  ACTIVE: {
    label: "Active",
    dotColor: "bg-emerald-400",
    textColor: "text-emerald-400",
    bgColor: "bg-emerald-500/10",
  },
  IDLE: {
    label: "Idle",
    dotColor: "bg-amber-400",
    textColor: "text-amber-400",
    bgColor: "bg-amber-500/10",
  },
  BUSY: {
    label: "Busy",
    dotColor: "bg-blue-400",
    textColor: "text-blue-400",
    bgColor: "bg-blue-500/10",
  },
  ERROR: {
    label: "Error",
    dotColor: "bg-red-400",
    textColor: "text-red-400",
    bgColor: "bg-red-500/10",
  },
  OFFLINE: {
    label: "Offline",
    dotColor: "bg-gray-400",
    textColor: "text-gray-400",
    bgColor: "bg-gray-500/10",
  },
  MAINTENANCE: {
    label: "Maintenance",
    dotColor: "bg-purple-400",
    textColor: "text-purple-400",
    bgColor: "bg-purple-500/10",
  },
};

interface AgentStatusBadgeProps {
  status: AgentStatusType;
  size?: "sm" | "md";
  className?: string;
}

export function AgentStatusBadge({
  status,
  size = "sm",
  className,
}: AgentStatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium",
        config.bgColor,
        config.textColor,
        size === "sm" && "px-2 py-0.5 text-[11px]",
        size === "md" && "px-2.5 py-1 text-xs",
        className
      )}
    >
      <span
        className={cn(
          "rounded-full",
          config.dotColor,
          status === "ACTIVE" && "animate-pulse",
          size === "sm" && "h-1.5 w-1.5",
          size === "md" && "h-2 w-2"
        )}
      />
      {config.label}
    </span>
  );
}
