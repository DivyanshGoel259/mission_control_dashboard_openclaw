"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Users, ListTodo, Clock } from "lucide-react";
import { cn, getInitials, formatRelativeTime } from "@/lib/utils";
import { AgentStatusBadge, type AgentStatusType } from "./agent-status-badge";

const roleColors: Record<string, string> = {
  CEO: "from-violet-600 to-purple-500",
  CTO: "from-blue-600 to-cyan-500",
  CMO: "from-rose-600 to-pink-500",
  COO: "from-amber-600 to-orange-500",
  VP_ENGINEERING: "from-indigo-600 to-blue-500",
  VP_MARKETING: "from-pink-600 to-rose-500",
  VP_OPERATIONS: "from-orange-600 to-amber-500",
  ENGINEERING_DIRECTOR: "from-indigo-500 to-violet-500",
  MARKETING_DIRECTOR: "from-pink-500 to-fuchsia-500",
  OPERATIONS_DIRECTOR: "from-teal-500 to-emerald-500",
  ENGINEERING_MANAGER: "from-blue-500 to-indigo-500",
  MARKETING_MANAGER: "from-fuchsia-500 to-pink-500",
  OPERATIONS_MANAGER: "from-emerald-500 to-teal-500",
  SENIOR_ENGINEER: "from-violet-500 to-indigo-500",
  FRONTEND_ENGINEER: "from-cyan-500 to-blue-500",
  BACKEND_ENGINEER: "from-green-500 to-emerald-500",
  SMART_CONTRACT_AUDITOR: "from-yellow-500 to-amber-500",
  QA_ENGINEER: "from-lime-500 to-green-500",
  DEVOPS_ENGINEER: "from-slate-500 to-gray-500",
  JUNIOR_ENGINEER: "from-sky-500 to-cyan-500",
  CONTENT_WRITER: "from-rose-500 to-orange-500",
  COMMUNITY_MANAGER: "from-purple-500 to-violet-500",
  MARKETING_SPECIALIST: "from-pink-500 to-rose-500",
  SOCIAL_MEDIA_MANAGER: "from-fuchsia-500 to-purple-500",
  SEO_SPECIALIST: "from-emerald-500 to-green-500",
  DATA_ANALYST: "from-blue-500 to-cyan-500",
  SECURITY_AUDITOR: "from-red-500 to-orange-500",
};

function formatRoleLabel(role: string): string {
  return role
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export interface AgentCardProps {
  id: string;
  name: string;
  slug: string;
  role: string;
  status: AgentStatusType;
  teamName?: string;
  teamColor?: string;
  taskCount: number;
  childCount: number;
  lastActiveAt: string | null;
  index?: number;
}

export function AgentCard({
  id,
  name,
  slug,
  role,
  status,
  teamName,
  teamColor,
  taskCount,
  childCount,
  lastActiveAt,
  index = 0,
}: AgentCardProps) {
  const router = useRouter();
  const initials = getInitials(name);
  const gradient = roleColors[role] || "from-violet-500 to-indigo-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      onClick={() => router.push(`/agents/${id}`)}
      className="group cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition-all duration-200 hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(124,58,237,0.08)]"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-lg",
              gradient
            )}
          >
            {initials}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)] group-hover:text-violet-400 transition-colors">
              {name}
            </h3>
            <p className="text-xs text-[var(--muted-foreground)]">
              {formatRoleLabel(role)}
            </p>
          </div>
        </div>
        <AgentStatusBadge status={status} />
      </div>

      <div className="mt-4 flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
        {teamName && (
          <div className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: teamColor || "#7c3aed" }}
            />
            <span>{teamName}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[var(--border)] pt-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
            <ListTodo className="h-3.5 w-3.5" />
            <span>{taskCount} tasks</span>
          </div>
          {childCount > 0 && (
            <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
              <Users className="h-3.5 w-3.5" />
              <span>{childCount} sub</span>
            </div>
          )}
        </div>
        {lastActiveAt && (
          <div className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
            <Clock className="h-3 w-3" />
            <span>{formatRelativeTime(lastActiveAt)}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
