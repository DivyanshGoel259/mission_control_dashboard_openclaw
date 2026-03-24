"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";
export type LogCategory = "TASK" | "COMMS" | "SYSTEM" | "DEPLOY" | "AUDIT" | "MODEL";

export interface LogEntryData {
  id: string;
  timestamp: string;
  level: LogLevel;
  agentName: string;
  agentRole: string;
  department: "Engineering" | "Marketing" | "Operations" | "Executive";
  message: string;
  category: LogCategory;
}

const levelStyles: Record<LogLevel, { bg: string; text: string }> = {
  INFO: { bg: "bg-blue-500/10", text: "text-blue-400" },
  WARN: { bg: "bg-amber-500/10", text: "text-amber-400" },
  ERROR: { bg: "bg-red-500/10", text: "text-red-400" },
  DEBUG: { bg: "bg-gray-500/10", text: "text-gray-400" },
};

const categoryStyles: Record<LogCategory, { bg: string; text: string }> = {
  TASK: { bg: "bg-violet-500/10", text: "text-violet-400" },
  COMMS: { bg: "bg-cyan-500/10", text: "text-cyan-400" },
  SYSTEM: { bg: "bg-orange-500/10", text: "text-orange-400" },
  DEPLOY: { bg: "bg-green-500/10", text: "text-green-400" },
  AUDIT: { bg: "bg-rose-500/10", text: "text-rose-400" },
  MODEL: { bg: "bg-indigo-500/10", text: "text-indigo-400" },
};

interface LogEntryProps {
  entry: LogEntryData;
  index: number;
}

export function LogEntry({ entry, index }: LogEntryProps) {
  const level = levelStyles[entry.level];
  const category = categoryStyles[entry.category];

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02, duration: 0.25 }}
      className="group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-[var(--muted)]/50"
    >
      {/* Timestamp */}
      <span className="shrink-0 font-mono text-xs text-[var(--muted-foreground)]">
        {entry.timestamp}
      </span>

      {/* Level Badge */}
      <span
        className={cn(
          "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
          level.bg,
          level.text
        )}
      >
        {entry.level}
      </span>

      {/* Agent Info */}
      <span className="shrink-0 flex items-center gap-1.5">
        <span className="text-sm font-medium text-[var(--foreground)]">
          {entry.agentName}
        </span>
        <span className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] text-[var(--muted-foreground)]">
          {entry.agentRole}
        </span>
      </span>

      {/* Message */}
      <span className="flex-1 text-sm text-[var(--muted-foreground)]">
        {entry.message}
      </span>

      {/* Category Tag */}
      <span
        className={cn(
          "shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
          category.bg,
          category.text
        )}
      >
        {entry.category}
      </span>
    </motion.div>
  );
}
