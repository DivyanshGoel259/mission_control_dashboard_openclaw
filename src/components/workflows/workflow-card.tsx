"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Workflow,
  Play,
  Pause,
  Pencil,
  Clock,
  Zap,
  CalendarClock,
  MousePointerClick,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WorkflowStepIndicator,
  type WorkflowStep,
} from "./workflow-step-indicator";

export type WorkflowStatus = "ACTIVE" | "PAUSED" | "DRAFT";
export type TriggerType = "MANUAL" | "SCHEDULED" | "EVENT";

export interface WorkflowCardData {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  stepCount: number;
  steps: WorkflowStep[];
  department: string;
  lastRun: string;
  successRate: number;
  trigger: TriggerType;
}

interface WorkflowCardProps {
  workflow: WorkflowCardData;
  index?: number;
}

const statusConfig: Record<
  WorkflowStatus,
  { color: string; pulse: boolean; label: string }
> = {
  ACTIVE: { color: "bg-emerald-500", pulse: true, label: "Active" },
  PAUSED: { color: "bg-amber-500", pulse: false, label: "Paused" },
  DRAFT: { color: "bg-gray-500", pulse: false, label: "Draft" },
};

const deptColors: Record<string, string> = {
  Engineering: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  Marketing: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  Operations: "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

const triggerConfig: Record<
  TriggerType,
  { icon: typeof Play; label: string; className: string }
> = {
  MANUAL: {
    icon: MousePointerClick,
    label: "Manual",
    className: "text-gray-400 bg-gray-500/10",
  },
  SCHEDULED: {
    icon: CalendarClock,
    label: "Scheduled",
    className: "text-violet-400 bg-violet-500/10",
  },
  EVENT: {
    icon: Zap,
    label: "Event",
    className: "text-cyan-400 bg-cyan-500/10",
  },
};

export function WorkflowCard({ workflow, index = 0 }: WorkflowCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const status = statusConfig[workflow.status];
  const dept = deptColors[workflow.department] || deptColors.Engineering;
  const trigger = triggerConfig[workflow.trigger];
  const TriggerIcon = trigger.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition-all duration-200 hover:border-violet-500/30 hover:shadow-[0_0_20px_rgba(124,58,237,0.08)]"
    >
      {/* Header Row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600/20 to-rose-500/20">
            <Workflow className="h-5 w-5 text-violet-400" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="truncate text-sm font-semibold text-[var(--foreground)] transition-colors group-hover:text-violet-400">
                {workflow.name}
              </h3>
            </div>
            <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
              {workflow.description}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              status.color,
              status.pulse && "animate-pulse"
            )}
          />
          <span className="text-[11px] font-medium text-[var(--muted-foreground)]">
            {status.label}
          </span>
        </div>
      </div>

      {/* Metadata Row */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {/* Step count */}
        <div className="flex items-center gap-1 text-xs text-[var(--muted-foreground)]">
          <Workflow className="h-3 w-3" />
          <span>{workflow.stepCount} steps</span>
        </div>

        {/* Department badge */}
        <span
          className={cn(
            "rounded-md border px-2 py-0.5 text-[10px] font-medium",
            dept
          )}
        >
          {workflow.department}
        </span>

        {/* Trigger badge */}
        <span
          className={cn(
            "flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-medium",
            trigger.className
          )}
        >
          <TriggerIcon className="h-2.5 w-2.5" />
          {trigger.label}
        </span>
      </div>

      {/* Step Indicator */}
      <div className="mt-3">
        <WorkflowStepIndicator steps={workflow.steps} compact />
      </div>

      {/* Success Rate & Last Run */}
      <div className="mt-4 space-y-2 border-t border-[var(--border)] pt-3">
        {/* Success rate bar */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-[var(--muted-foreground)]">Success rate</span>
          <span className="font-medium text-[var(--foreground)]">
            {workflow.successRate}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]/30">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${workflow.successRate}%` }}
            transition={{ duration: 0.8, delay: index * 0.05 + 0.3, ease: "easeOut" as const }}
            className={cn(
              "h-full rounded-full",
              workflow.successRate >= 90
                ? "bg-emerald-500"
                : workflow.successRate >= 70
                  ? "bg-amber-500"
                  : "bg-red-500"
            )}
          />
        </div>

        {/* Last run */}
        <div className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
          <Clock className="h-3 w-3" />
          <span>Last run {workflow.lastRun}</span>
        </div>
      </div>

      {/* Hover Action Buttons */}
      <motion.div
        initial={false}
        animate={{
          opacity: isHovered ? 1 : 0,
          y: isHovered ? 0 : 4,
        }}
        transition={{ duration: 0.15 }}
        className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1"
        style={{ pointerEvents: isHovered ? "auto" : "none" }}
      >
        <button
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] hover:border-violet-500/30"
          title="Edit workflow"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        {workflow.status === "ACTIVE" ? (
          <button
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-amber-400 hover:border-amber-500/30"
            title="Pause workflow"
          >
            <Pause className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--background)] border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:text-emerald-400 hover:border-emerald-500/30"
            title="Resume workflow"
          >
            <Play className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 text-white shadow-sm transition-opacity hover:opacity-90"
          title="Run workflow"
        >
          <Play className="h-3.5 w-3.5" />
        </button>
      </motion.div>
    </motion.div>
  );
}
