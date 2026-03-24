"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Filter,
  X,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type TaskStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "IN_REVIEW"
  | "BLOCKED"
  | "COMPLETED"
  | "CANCELLED";

export type TaskPriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type TaskType =
  | "DEVELOPMENT"
  | "RESEARCH"
  | "MARKETING"
  | "OPERATIONS"
  | "SECURITY"
  | "DESIGN";

export interface TaskFilters {
  search: string;
  statuses: TaskStatus[];
  priorities: TaskPriority[];
  type: TaskType | null;
  assignee: string | null;
}

interface TaskFiltersBarProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
}

const statusOptions: { value: TaskStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "BLOCKED", label: "Blocked" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const priorityOptions: { value: TaskPriority; label: string; color: string }[] = [
  { value: "CRITICAL", label: "Critical", color: "bg-red-500" },
  { value: "HIGH", label: "High", color: "bg-orange-500" },
  { value: "MEDIUM", label: "Medium", color: "bg-amber-400" },
  { value: "LOW", label: "Low", color: "bg-gray-400" },
];

const typeOptions: { value: TaskType; label: string }[] = [
  { value: "DEVELOPMENT", label: "Development" },
  { value: "RESEARCH", label: "Research" },
  { value: "MARKETING", label: "Marketing" },
  { value: "OPERATIONS", label: "Operations" },
  { value: "SECURITY", label: "Security" },
  { value: "DESIGN", label: "Design" },
];

const assigneeOptions = [
  "Commander-Prime",
  "CEO-Alpha",
  "CTO-Nexus",
  "CMO-Blaze",
  "Engineer-5",
  "Analyst-3",
  "Scout-7",
  "DevOps-2",
  "Designer-4",
  "SecurityBot-1",
];

function MultiSelectDropdown({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: { value: string; label: string; color?: string }[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--muted)]",
          selected.length > 0
            ? "text-[var(--foreground)] border-[var(--primary)]/40"
            : "text-[var(--muted-foreground)]"
        )}
      >
        <Filter className="h-3 w-3" />
        {label}
        {selected.length > 0 && (
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[var(--primary)] text-[10px] text-white">
            {selected.length}
          </span>
        )}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="absolute left-0 top-full z-50 mt-1 w-48 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-lg"
          >
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => onToggle(opt.value)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                  selected.includes(opt.value)
                    ? "bg-[var(--primary)]/10 text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                <div
                  className={cn(
                    "flex h-3.5 w-3.5 items-center justify-center rounded border",
                    selected.includes(opt.value)
                      ? "border-[var(--primary)] bg-[var(--primary)]"
                      : "border-[var(--border)]"
                  )}
                >
                  {selected.includes(opt.value) && (
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                      <path d="M1 4L3 6L7 2" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                {opt.color && <span className={cn("h-2 w-2 rounded-full", opt.color)} />}
                {opt.label}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

function SingleSelectDropdown({
  label,
  options,
  selected,
  onSelect,
}: {
  label: string;
  options: { value: string; label: string }[];
  selected: string | null;
  onSelect: (value: string | null) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--muted)]",
          selected
            ? "text-[var(--foreground)] border-[var(--primary)]/40"
            : "text-[var(--muted-foreground)]"
        )}
      >
        {selected
          ? options.find((o) => o.value === selected)?.label || label
          : label}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute left-0 top-full z-50 mt-1 w-48 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-lg"
          >
            <button
              onClick={() => {
                onSelect(null);
                setOpen(false);
              }}
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                !selected
                  ? "bg-[var(--primary)]/10 text-[var(--foreground)]"
                  : "text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
              )}
            >
              All
            </button>
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onSelect(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                  selected === opt.value
                    ? "bg-[var(--primary)]/10 text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}

export function TaskFiltersBar({ filters, onFiltersChange }: TaskFiltersBarProps) {
  const hasActiveFilters =
    filters.search ||
    filters.statuses.length > 0 ||
    filters.priorities.length > 0 ||
    filters.type ||
    filters.assignee;

  const clearFilters = () => {
    onFiltersChange({
      search: "",
      statuses: [],
      priorities: [],
      type: null,
      assignee: null,
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="flex flex-wrap items-center gap-2"
    >
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
        <input
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="h-8 w-56 rounded-lg border border-[var(--border)] bg-[var(--card)] pl-8 pr-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--primary)] focus:outline-none focus:ring-1 focus:ring-[var(--primary)]/30"
        />
      </div>

      {/* Status Multi-Select */}
      <MultiSelectDropdown
        label="Status"
        options={statusOptions}
        selected={filters.statuses}
        onToggle={(value) => {
          const status = value as TaskStatus;
          const newStatuses = filters.statuses.includes(status)
            ? filters.statuses.filter((s) => s !== status)
            : [...filters.statuses, status];
          onFiltersChange({ ...filters, statuses: newStatuses });
        }}
      />

      {/* Priority Multi-Select */}
      <MultiSelectDropdown
        label="Priority"
        options={priorityOptions}
        selected={filters.priorities}
        onToggle={(value) => {
          const priority = value as TaskPriority;
          const newPriorities = filters.priorities.includes(priority)
            ? filters.priorities.filter((p) => p !== priority)
            : [...filters.priorities, priority];
          onFiltersChange({ ...filters, priorities: newPriorities });
        }}
      />

      {/* Type Select */}
      <SingleSelectDropdown
        label="Type"
        options={typeOptions}
        selected={filters.type}
        onSelect={(value) =>
          onFiltersChange({ ...filters, type: value as TaskType | null })
        }
      />

      {/* Assignee Select */}
      <SingleSelectDropdown
        label="Assignee"
        options={assigneeOptions.map((a) => ({ value: a, label: a }))}
        selected={filters.assignee}
        onSelect={(value) => onFiltersChange({ ...filters, assignee: value })}
      />

      {/* Clear Filters */}
      {hasActiveFilters && (
        <motion.button
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={clearFilters}
          className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/10"
        >
          <X className="h-3 w-3" />
          Clear
        </motion.button>
      )}
    </motion.div>
  );
}
