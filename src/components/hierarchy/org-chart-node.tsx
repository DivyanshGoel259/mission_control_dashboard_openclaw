"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { motion } from "framer-motion";
import { getInitials } from "@/lib/utils";

export interface AgentNodeData {
  name: string;
  role: string;
  department: "Engineering" | "Marketing" | "Operations" | "Executive";
  status: "active" | "idle" | "busy" | "error" | "offline";
  team?: string;
  isRoot?: boolean;
  isLeaf?: boolean;
  [key: string]: unknown;
}

const departmentColors: Record<string, { bg: string; text: string; border: string }> = {
  Engineering: {
    bg: "bg-violet-500/20",
    text: "text-violet-400",
    border: "border-violet-500/30",
  },
  Marketing: {
    bg: "bg-rose-500/20",
    text: "text-rose-400",
    border: "border-rose-500/30",
  },
  Operations: {
    bg: "bg-amber-500/20",
    text: "text-amber-400",
    border: "border-amber-500/30",
  },
  Executive: {
    bg: "bg-emerald-500/20",
    text: "text-emerald-400",
    border: "border-emerald-500/30",
  },
};

const statusColors: Record<string, { dot: string; label: string }> = {
  active: { dot: "bg-emerald-400", label: "Active" },
  idle: { dot: "bg-amber-400", label: "Idle" },
  busy: { dot: "bg-blue-400", label: "Busy" },
  error: { dot: "bg-red-400", label: "Error" },
  offline: { dot: "bg-gray-400", label: "Offline" },
};

function OrgChartNodeComponent({ data, selected }: NodeProps) {
  const nodeData = data as AgentNodeData;
  const dept = departmentColors[nodeData.department] || departmentColors.Executive;
  const status = statusColors[nodeData.status] || statusColors.active;
  const initials = getInitials(nodeData.name);

  return (
    <>
      {/* Top Handle (input) - hidden for root node */}
      {!nodeData.isRoot && (
        <Handle
          type="target"
          position={Position.Top}
          className="!h-2 !w-2 !border-2 !border-[var(--card)] !bg-[var(--primary)]"
        />
      )}

      <motion.div
        whileHover={{ scale: 1.03 }}
        transition={{ duration: 0.15 }}
        className={`
          group relative w-[220px] cursor-pointer rounded-xl border
          border-[var(--border)] bg-[var(--card)] p-4 shadow-sm
          transition-shadow duration-200
          hover:shadow-[0_0_24px_rgba(124,58,237,0.25)]
          ${selected ? "ring-2 ring-[var(--primary)] ring-offset-1 ring-offset-[var(--background)]" : ""}
        `}
      >
        {/* Header: Avatar + Status */}
        <div className="flex items-start gap-3">
          {/* Avatar */}
          <div
            className={`
              flex h-10 w-10 shrink-0 items-center justify-center rounded-lg
              text-sm font-bold ${dept.bg} ${dept.text}
            `}
          >
            {initials}
          </div>

          <div className="min-w-0 flex-1">
            {/* Name */}
            <p className="truncate text-sm font-semibold text-[var(--foreground)]">
              {nodeData.name}
            </p>
            {/* Role */}
            <p className="truncate text-xs text-[var(--muted-foreground)]">
              {nodeData.role}
            </p>
          </div>
        </div>

        {/* Footer: Status + Department Badge */}
        <div className="mt-3 flex items-center justify-between">
          {/* Status */}
          <div className="flex items-center gap-1.5">
            <span className={`h-1.5 w-1.5 rounded-full ${status.dot} animate-pulse`} />
            <span className="text-[10px] font-medium text-[var(--muted-foreground)]">
              {status.label}
            </span>
          </div>

          {/* Department Badge */}
          <span
            className={`
              rounded-full border px-2 py-0.5 text-[10px] font-medium
              ${dept.bg} ${dept.text} ${dept.border}
            `}
          >
            {nodeData.department}
          </span>
        </div>

        {/* Subtle glow line on hover */}
        <div className="absolute inset-x-0 -bottom-px h-px bg-gradient-to-r from-transparent via-[var(--primary)] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </motion.div>

      {/* Bottom Handle (output) - hidden for leaf nodes */}
      {!nodeData.isLeaf && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!h-2 !w-2 !border-2 !border-[var(--card)] !bg-[var(--primary)]"
        />
      )}
    </>
  );
}

export const OrgChartNode = memo(OrgChartNodeComponent);
