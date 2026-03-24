"use client";

import { motion } from "framer-motion";
import {
  Pencil,
  Pause,
  RotateCcw,
  Trash2,
  Clock,
  Users,
} from "lucide-react";
import { cn, getInitials, formatRelativeTime } from "@/lib/utils";
import { AgentStatusBadge, type AgentStatusType } from "./agent-status-badge";

interface AgentDetailHeaderProps {
  name: string;
  role: string;
  status: AgentStatusType;
  teamName?: string;
  teamColor?: string;
  lastActiveAt: string | null;
  childCount?: number;
}

const roleGradients: Record<string, string> = {
  CEO: "from-violet-600 to-purple-500",
  CTO: "from-blue-600 to-cyan-500",
  SENIOR_ENGINEER: "from-violet-500 to-indigo-500",
  FRONTEND_ENGINEER: "from-cyan-500 to-blue-500",
  BACKEND_ENGINEER: "from-green-500 to-emerald-500",
  DEVOPS_ENGINEER: "from-slate-500 to-gray-500",
  QA_ENGINEER: "from-lime-500 to-green-500",
  DATA_ANALYST: "from-blue-500 to-cyan-500",
  SECURITY_AUDITOR: "from-red-500 to-orange-500",
  SMART_CONTRACT_AUDITOR: "from-yellow-500 to-amber-500",
};

function formatRoleLabel(role: string): string {
  return role
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function AgentDetailHeader({
  name,
  role,
  status,
  teamName,
  teamColor,
  lastActiveAt,
  childCount = 0,
}: AgentDetailHeaderProps) {
  const initials = getInitials(name);
  const gradient = roleGradients[role] || "from-violet-600 to-rose-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-5">
          {/* Large Avatar */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className={cn(
              "flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-2xl font-bold text-white shadow-xl",
              gradient
            )}
          >
            {initials}
          </motion.div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-[var(--foreground)] sm:text-2xl">
                {name}
              </h1>
              <AgentStatusBadge status={status} size="md" />
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-md bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-400">
                {formatRoleLabel(role)}
              </span>
              {teamName && (
                <span className="flex items-center gap-1.5 rounded-md bg-[var(--muted)]/50 px-2.5 py-1 text-xs font-medium text-[var(--muted-foreground)]">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: teamColor || "#7c3aed" }}
                  />
                  {teamName}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
              {lastActiveAt && (
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Last active {formatRelativeTime(lastActiveAt)}
                </span>
              )}
              {childCount > 0 && (
                <span className="flex items-center gap-1">
                  <Users className="h-3.5 w-3.5" />
                  {childCount} direct report{childCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="flex flex-wrap items-center gap-2"
        >
          <button className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]">
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-400 transition-colors hover:bg-amber-500/20">
            <Pause className="h-3.5 w-3.5" />
            Pause
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2 text-xs font-medium text-blue-400 transition-colors hover:bg-blue-500/20">
            <RotateCcw className="h-3.5 w-3.5" />
            Restart
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20">
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
