"use client";

import { motion } from "framer-motion";
import { Calendar, CheckSquare } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

export type TaskPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "COMPLETED";
export type TaskType =
  | "Bug"
  | "Feature"
  | "Research"
  | "Audit"
  | "Deployment"
  | "Marketing"
  | "Content";

export interface Task {
  id: string;
  title: string;
  priority: TaskPriority;
  status: TaskStatus;
  type: TaskType;
  assignee: string;
  dueDate: string;
  subtasks?: { done: number; total: number };
}

const priorityColors: Record<TaskPriority, string> = {
  CRITICAL: "bg-red-500",
  HIGH: "bg-orange-500",
  MEDIUM: "bg-amber-400",
  LOW: "bg-green-500",
};

const typeColors: Record<TaskType, { bg: string; text: string }> = {
  Bug: { bg: "bg-red-500/10", text: "text-red-400" },
  Feature: { bg: "bg-violet-500/10", text: "text-violet-400" },
  Research: { bg: "bg-cyan-500/10", text: "text-cyan-400" },
  Audit: { bg: "bg-amber-500/10", text: "text-amber-400" },
  Deployment: { bg: "bg-blue-500/10", text: "text-blue-400" },
  Marketing: { bg: "bg-rose-500/10", text: "text-rose-400" },
  Content: { bg: "bg-emerald-500/10", text: "text-emerald-400" },
};

const avatarGradients = [
  "from-violet-500 to-rose-500",
  "from-blue-500 to-cyan-500",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-pink-500 to-purple-500",
  "from-indigo-500 to-blue-500",
];

function getAvatarGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return avatarGradients[Math.abs(hash) % avatarGradients.length];
}

interface TaskCardProps {
  task: Task;
}

export function TaskCard({ task }: TaskCardProps) {
  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      className={cn(
        "rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm",
        "transition-all duration-200 cursor-pointer",
        "hover:border-violet-500/30 hover:shadow-[0_0_15px_rgba(139,92,246,0.08)]"
      )}
    >
      {/* Top Row: Priority + Type */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={cn("h-2.5 w-2.5 rounded-full", priorityColors[task.priority])}
            title={task.priority}
          />
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
              typeColors[task.type].bg,
              typeColors[task.type].text
            )}
          >
            {task.type}
          </span>
        </div>
      </div>

      {/* Title */}
      <h4 className="mb-3 text-sm font-semibold text-[var(--foreground)] line-clamp-2 leading-snug">
        {task.title}
      </h4>

      {/* Bottom Row: Assignee + Due Date + Subtasks */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Assignee Avatar */}
          <div
            className={cn(
              "flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br text-[9px] font-bold text-white",
              getAvatarGradient(task.assignee)
            )}
            title={task.assignee}
          >
            {getInitials(task.assignee)}
          </div>
          <span className="text-[11px] text-[var(--muted-foreground)] truncate max-w-[80px]">
            {task.assignee}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Subtasks */}
          {task.subtasks && (
            <div className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
              <CheckSquare className="h-3 w-3" />
              <span>
                {task.subtasks.done}/{task.subtasks.total}
              </span>
            </div>
          )}

          {/* Due Date */}
          <div className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
            <Calendar className="h-3 w-3" />
            <span>{task.dueDate}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
