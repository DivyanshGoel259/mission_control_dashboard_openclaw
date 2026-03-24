"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { TaskCard, type Task, type TaskStatus } from "./task-card";

interface KanbanColumnProps {
  status: TaskStatus;
  title: string;
  tasks: Task[];
  colorDot: string;
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" as const } },
};

export function KanbanColumn({ status, title, tasks, colorDot }: KanbanColumnProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" as const }}
      className="flex h-full min-w-[280px] flex-1 flex-col"
    >
      {/* Column Header */}
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <span className={cn("h-3 w-3 rounded-full", colorDot)} />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            {title}
          </h3>
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[var(--muted)] px-1.5 text-[10px] font-bold text-[var(--muted-foreground)]">
            {tasks.length}
          </span>
        </div>
      </div>

      {/* Scrollable Task List */}
      <div className="flex-1 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--background)]/50 p-2">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="flex flex-col gap-2"
        >
          {tasks.map((task) => (
            <motion.div key={task.id} variants={itemVariants}>
              <TaskCard task={task} />
            </motion.div>
          ))}

          {tasks.length === 0 && (
            <div className="flex items-center justify-center py-8 text-xs text-[var(--muted-foreground)]">
              No tasks
            </div>
          )}
        </motion.div>

        {/* Add Task Button */}
        <button
          className={cn(
            "mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[var(--border)] px-3 py-2.5",
            "text-xs font-medium text-[var(--muted-foreground)]",
            "transition-all duration-200 hover:border-violet-500/40 hover:text-violet-400 hover:bg-violet-500/5"
          )}
        >
          <Plus className="h-3.5 w-3.5" />
          Add Task
        </button>
      </div>
    </motion.div>
  );
}
