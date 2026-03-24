"use client";

import { motion } from "framer-motion";
import { Search, Filter, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import type { LogLevel } from "./log-entry";

export type DateRange = "today" | "7days" | "30days" | "custom";
export type DepartmentFilter = "All" | "Engineering" | "Marketing" | "Operations";

interface LogFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  levelFilter: "All" | LogLevel;
  onLevelChange: (level: "All" | LogLevel) => void;
  agentFilter: string;
  onAgentChange: (agent: string) => void;
  departmentFilter: DepartmentFilter;
  onDepartmentChange: (dept: DepartmentFilter) => void;
  dateRange: DateRange;
  onDateRangeChange: (range: DateRange) => void;
  agentOptions: string[];
}

const levels: ("All" | LogLevel)[] = ["All", "INFO", "WARN", "ERROR", "DEBUG"];

const levelBadge: Record<string, string> = {
  All: "bg-[var(--muted)] text-[var(--muted-foreground)]",
  INFO: "bg-blue-500/10 text-blue-400",
  WARN: "bg-amber-500/10 text-amber-400",
  ERROR: "bg-red-500/10 text-red-400",
  DEBUG: "bg-gray-500/10 text-gray-400",
};

const departments: DepartmentFilter[] = ["All", "Engineering", "Marketing", "Operations"];

const dateRanges: { value: DateRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "7days", label: "Last 7 days" },
  { value: "30days", label: "Last 30 days" },
  { value: "custom", label: "Custom" },
];

export function LogFilters({
  searchQuery,
  onSearchChange,
  levelFilter,
  onLevelChange,
  agentFilter,
  onAgentChange,
  departmentFilter,
  onDepartmentChange,
  dateRange,
  onDateRangeChange,
  agentOptions,
}: LogFiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Search Input */}
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 focus-within:border-violet-500/50 transition-colors">
          <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder="Search logs..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-48 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none"
          />
        </div>

        {/* Level Filter Tabs */}
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-1">
          {levels.map((lvl) => (
            <button
              key={lvl}
              onClick={() => onLevelChange(lvl)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-semibold transition-all",
                levelFilter === lvl
                  ? lvl === "All"
                    ? "bg-violet-600 text-white shadow-sm"
                    : levelBadge[lvl] + " ring-1 ring-current/20"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
              )}
            >
              {lvl}
            </button>
          ))}
        </div>

        {/* Agent Dropdown */}
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-[var(--muted-foreground)]" />
          <select
            value={agentFilter}
            onChange={(e) => onAgentChange(e.target.value)}
            className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-violet-500/50"
          >
            <option value="All">All Agents</option>
            {agentOptions.map((agent) => (
              <option key={agent} value={agent}>
                {agent}
              </option>
            ))}
          </select>
        </div>

        {/* Department Filter */}
        <select
          value={departmentFilter}
          onChange={(e) => onDepartmentChange(e.target.value as DepartmentFilter)}
          className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-violet-500/50"
        >
          {departments.map((dept) => (
            <option key={dept} value={dept}>
              {dept === "All" ? "All Departments" : dept}
            </option>
          ))}
        </select>

        {/* Date Range */}
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-1">
          <Calendar className="ml-2 h-4 w-4 text-[var(--muted-foreground)]" />
          {dateRanges.map((range) => (
            <button
              key={range.value}
              onClick={() => onDateRangeChange(range.value)}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-all",
                dateRange === range.value
                  ? "bg-violet-600 text-white shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"
              )}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
