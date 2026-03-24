"use client";

import { ListTodo, Loader2 } from "lucide-react";
import { useTasks } from "@/hooks/use-agents";

type TaskStatus = "IN_PROGRESS" | "PENDING" | "IN_REVIEW" | "BLOCKED" | "COMPLETED" | "CANCELLED";
type Priority = "HIGH" | "MEDIUM" | "LOW" | "CRITICAL";

const statusConfig: Record<string, { label: string; classes: string }> = {
  IN_PROGRESS: { label: "In Progress", classes: "bg-blue-500/10 text-blue-400 border-blue-500/20" },
  PENDING:     { label: "Pending",     classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  TODO:        { label: "To Do",       classes: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20" },
  IN_REVIEW:   { label: "In Review",   classes: "bg-violet-500/10 text-violet-400 border-violet-500/20" },
  BLOCKED:     { label: "Blocked",     classes: "bg-red-500/10 text-red-400 border-red-500/20" },
  COMPLETED:   { label: "Done",        classes: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
  CANCELLED:   { label: "Cancelled",   classes: "bg-gray-500/10 text-gray-400 border-gray-500/20" },
};

const priorityColors: Record<string, string> = {
  CRITICAL: "bg-red-500", HIGH: "bg-orange-500", MEDIUM: "bg-amber-400", LOW: "bg-emerald-400",
};

export function ActiveTasksWidget() {
  const { data, isLoading } = useTasks({ status: "IN_PROGRESS" });
  const tasks = (data?.tasks || []).slice(0, 5);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListTodo className="h-4 w-4 text-[var(--muted-foreground)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Active Tasks</h3>
        </div>
        <span className="text-xs text-[var(--muted-foreground)]">{isLoading ? "..." : `${data?.total ?? 0} tasks`}</span>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
      ) : tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <ListTodo className="mb-2 h-8 w-8 text-[var(--muted-foreground)]" />
          <p className="text-xs text-[var(--muted-foreground)]">No active tasks yet</p>
          <p className="text-[10px] text-[var(--muted-foreground)] mt-1">Create tasks from the Task Board</p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task: { id: string; title: string; status: string; priority: string; assignee?: { name: string } }) => {
            const status = statusConfig[task.status] || statusConfig.TODO;
            return (
              <div key={task.id} className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 hover:bg-[var(--muted)] transition-colors">
                <span className={`h-2 w-2 shrink-0 rounded-full ${priorityColors[task.priority] || "bg-gray-400"}`} title={task.priority} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-[var(--foreground)]">{task.title}</p>
                  <p className="mt-0.5 text-[10px] text-[var(--muted-foreground)]">{task.assignee?.name || "Unassigned"}</p>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${status.classes}`}>{status.label}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}