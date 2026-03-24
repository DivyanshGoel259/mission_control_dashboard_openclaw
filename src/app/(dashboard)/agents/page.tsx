"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Plus,
  LayoutGrid,
  List,
  Filter,
  ChevronDown,
  Users,
  ListTodo,
  Clock,
  Bot,
} from "lucide-react";
import { cn, formatRelativeTime } from "@/lib/utils";
import { useAgents } from "@/hooks/use-agents";
import { PageHeader } from "@/components/shared/page-header";
import { AgentCard, type AgentCardProps } from "@/components/agents/agent-card";
import { AgentStatusBadge, type AgentStatusType } from "@/components/agents/agent-status-badge";

// ─── Filter Options ────────────────────────────────────────────────────────────

const DEPARTMENT_OPTIONS = ["All", "Engineering", "Marketing", "Operations", "Executive"] as const;
const STATUS_OPTIONS: ("All" | AgentStatusType)[] = ["All", "ACTIVE", "IDLE", "BUSY", "ERROR", "OFFLINE"];
const HIERARCHY_OPTIONS = [
  { value: "All", label: "All Levels" },
  { value: "C_SUITE", label: "C-Suite" },
{ value: "MANAGER", label: "Manager" },
  { value: "SENIOR_IC", label: "Senior IC" },
  { value: "IC", label: "IC" },
  { value: "JUNIOR_IC", label: "Junior IC" },
] as const;

const ROLE_TO_DEPARTMENT: Record<string, string> = {
  CEO: "Executive",
  CTO: "Engineering",
  CMO: "Marketing",
  COO: "Operations",
  ENGINEERING_MANAGER: "Engineering",
  MARKETING_MANAGER: "Marketing",
  OPERATIONS_MANAGER: "Operations",
  SENIOR_ENGINEER: "Engineering",
  FRONTEND_ENGINEER: "Engineering",
  BACKEND_ENGINEER: "Engineering",
  SMART_CONTRACT_AUDITOR: "Engineering",
  QA_ENGINEER: "Engineering",
  DEVOPS_ENGINEER: "Engineering",
  JUNIOR_ENGINEER: "Engineering",
  CONTENT_WRITER: "Marketing",
  COMMUNITY_MANAGER: "Marketing",
  MARKETING_SPECIALIST: "Marketing",
  SOCIAL_MEDIA_MANAGER: "Marketing",
  SEO_SPECIALIST: "Marketing",
  DATA_ANALYST: "Operations",
  SECURITY_AUDITOR: "Engineering",
};

const ROLE_TO_HIERARCHY: Record<string, string> = {
  CEO: "C_SUITE",
  CTO: "C_SUITE",
  CMO: "C_SUITE",
  COO: "C_SUITE",
  ENGINEERING_MANAGER: "MANAGER",
  MARKETING_MANAGER: "MANAGER",
  OPERATIONS_MANAGER: "MANAGER",
  SENIOR_ENGINEER: "SENIOR_IC",
  FRONTEND_ENGINEER: "IC",
  BACKEND_ENGINEER: "IC",
  SMART_CONTRACT_AUDITOR: "IC",
  QA_ENGINEER: "IC",
  DEVOPS_ENGINEER: "IC",
  JUNIOR_ENGINEER: "JUNIOR_IC",
  CONTENT_WRITER: "IC",
  COMMUNITY_MANAGER: "IC",
  MARKETING_SPECIALIST: "IC",
  SOCIAL_MEDIA_MANAGER: "IC",
  SEO_SPECIALIST: "IC",
  DATA_ANALYST: "IC",
  SECURITY_AUDITOR: "IC",
};

function formatRoleLabel(role: string): string {
  return role
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

// ─── Dropdown Component ────────────────────────────────────────────────────────

function FilterDropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
          value !== "All"
            ? "border-violet-500/30 bg-violet-500/10 text-violet-400"
            : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
        )}
      >
        <Filter className="h-3.5 w-3.5" />
        {label}: {options.find((o) => o.value === value)?.label || value}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-full z-20 mt-1 min-w-[160px] overflow-hidden rounded-lg border border-[var(--border)] bg-[var(--card)] py-1 shadow-xl"
            >
              {options.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={cn(
                    "w-full px-3 py-1.5 text-left text-xs transition-colors",
                    opt.value === value
                      ? "bg-violet-500/10 text-violet-400"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function AgentsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [hierarchyFilter, setHierarchyFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { data, isLoading, refetch } = useAgents();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allAgents: AgentCardProps[] = (data?.agents || []).map((a: any) => ({
    id: a.openclawId || a.id, name: a.name, slug: a.slug || a.openclawId, role: a.role,
    status: a.status || "ACTIVE", teamName: a.teamName || a.department, teamColor: a.teamColor || "#3b82f6",
    taskCount: a.taskCount || 0, childCount: a.childCount || 0, lastActiveAt: a.lastActiveAt || new Date().toISOString(),
  }));

  const filteredAgents = useMemo(() => {
    return allAgents.filter((agent) => {
      // Search
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchesName = agent.name.toLowerCase().includes(q);
        const matchesRole = formatRoleLabel(agent.role).toLowerCase().includes(q);
        if (!matchesName && !matchesRole) return false;
      }
      // Department
      if (departmentFilter !== "All") {
        const dept = ROLE_TO_DEPARTMENT[agent.role];
        if (dept !== departmentFilter) return false;
      }
      // Status
      if (statusFilter !== "All" && agent.status !== statusFilter) return false;
      // Hierarchy
      if (hierarchyFilter !== "All") {
        const hier = ROLE_TO_HIERARCHY[agent.role];
        if (hier !== hierarchyFilter) return false;
      }
      return true;
    });
  }, [searchQuery, departmentFilter, statusFilter, hierarchyFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ACTIVE: 0, IDLE: 0, BUSY: 0, ERROR: 0, OFFLINE: 0 };
    allAgents.forEach((a) => { if (counts[a.status] !== undefined) counts[a.status]++; });
    return counts;
  }, [allAgents]);

  return (
    <div>
      <PageHeader
        title="Agent Registry"
        description="View, manage, and monitor all AI agents in your Vanna Protocol organization"
        actions={
          <button className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-violet-500/20 transition-all hover:shadow-violet-500/40">
            <Plus className="h-4 w-4" />
            Create Agent
          </button>
        }
      />

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        {/* Search */}
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search agents by name or role..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2 pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
          />
        </div>

        {/* Filters + View Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            label="Department"
            value={departmentFilter}
            options={DEPARTMENT_OPTIONS.map((d) => ({ value: d, label: d }))}
            onChange={setDepartmentFilter}
          />
          <FilterDropdown
            label="Status"
            value={statusFilter}
            options={STATUS_OPTIONS.map((s) => ({
              value: s,
              label: s === "All" ? "All" : s.charAt(0) + s.slice(1).toLowerCase(),
            }))}
            onChange={setStatusFilter}
          />
          <FilterDropdown
            label="Level"
            value={hierarchyFilter}
            options={HIERARCHY_OPTIONS.map((h) => ({ value: h.value, label: h.label }))}
            onChange={setHierarchyFilter}
          />

          <div className="ml-2 flex items-center rounded-lg border border-[var(--border)] bg-[var(--background)]">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "rounded-l-lg p-2 transition-colors",
                viewMode === "grid"
                  ? "bg-violet-500/10 text-violet-400"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "rounded-r-lg p-2 transition-colors",
                viewMode === "list"
                  ? "bg-violet-500/10 text-violet-400"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Results Count */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2, delay: 0.15 }}
        className="mb-4 flex items-center gap-2 text-sm text-[var(--muted-foreground)]"
      >
        <Bot className="h-4 w-4" />
        <span>
          Showing <span className="font-medium text-[var(--foreground)]">{filteredAgents.length}</span> of{" "}
          {allAgents.length} agents
        </span>
      </motion.div>

      {/* Loading State */}
      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm animate-pulse">
              <div className="mb-4 flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[var(--muted)]" />
                <div className="space-y-2 flex-1">
                  <div className="h-3 w-24 rounded bg-[var(--muted)]" />
                  <div className="h-2 w-16 rounded bg-[var(--muted)]" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="h-2 w-full rounded bg-[var(--muted)]" />
                <div className="h-2 w-2/3 rounded bg-[var(--muted)]" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Grid View */}
      {!isLoading && viewMode === "grid" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredAgents.map((agent, idx) => (
            <AgentCard key={agent.id} {...agent} index={idx} />
          ))}
        </div>
      )}

      {/* List View */}
      {!isLoading && viewMode === "list" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]/30">
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--muted-foreground)]">
                  Agent
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-[var(--muted-foreground)]">
                  Status
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-medium text-[var(--muted-foreground)] md:table-cell">
                  Department
                </th>
                <th className="hidden px-4 py-3 text-center text-xs font-medium text-[var(--muted-foreground)] lg:table-cell">
                  Tasks
                </th>
                <th className="hidden px-4 py-3 text-center text-xs font-medium text-[var(--muted-foreground)] lg:table-cell">
                  Sub-Agents
                </th>
                <th className="hidden px-4 py-3 text-right text-xs font-medium text-[var(--muted-foreground)] sm:table-cell">
                  Last Active
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAgents.map((agent, idx) => (
                <motion.tr
                  key={agent.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                  onClick={() => (window.location.href = `/agents/${agent.id}`)}
                  className="cursor-pointer border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--muted)]/20"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white",
                          agent.role === "CEO"
                            ? "from-violet-600 to-purple-500"
                            : agent.role === "CTO"
                            ? "from-blue-600 to-cyan-500"
                            : agent.role === "CMO"
                            ? "from-rose-600 to-pink-500"
                            : agent.role === "COO"
                            ? "from-amber-600 to-orange-500"
                            : "from-violet-500 to-indigo-500"
                        )}
                      >
                        {agent.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--foreground)]">{agent.name}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {formatRoleLabel(agent.role)}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <AgentStatusBadge status={agent.status} />
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: agent.teamColor || "#7c3aed" }}
                      />
                      {agent.teamName}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-center lg:table-cell">
                    <span className="flex items-center justify-center gap-1 text-xs text-[var(--muted-foreground)]">
                      <ListTodo className="h-3.5 w-3.5" />
                      {agent.taskCount}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-center lg:table-cell">
                    <span className="flex items-center justify-center gap-1 text-xs text-[var(--muted-foreground)]">
                      <Users className="h-3.5 w-3.5" />
                      {agent.childCount}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-right sm:table-cell">
                    {agent.lastActiveAt && (
                      <span className="flex items-center justify-end gap-1 text-xs text-[var(--muted-foreground)]">
                        <Clock className="h-3 w-3" />
                        {formatRelativeTime(agent.lastActiveAt)}
                      </span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Empty State */}
      {filteredAgents.length === 0 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center"
        >
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">
            <Bot className="h-8 w-8 text-violet-400" />
          </div>
          <h3 className="mb-1 text-lg font-semibold text-[var(--foreground)]">No agents found</h3>
          <p className="mb-4 text-sm text-[var(--muted-foreground)]">
            Try adjusting your search or filters to find what you&apos;re looking for.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setDepartmentFilter("All");
              setStatusFilter("All");
              setHierarchyFilter("All");
            }}
            className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]"
          >
            Clear Filters
          </button>
        </motion.div>
      )}

      {/* Bottom Stats Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border)] bg-[var(--card)] px-6 py-4 shadow-sm"
      >
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--foreground)]">
          <Bot className="h-4 w-4 text-violet-400" />
          Total Fleet: {allAgents.length} agents
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {(
            [
              { status: "ACTIVE" as AgentStatusType, label: "Active", color: "text-emerald-400" },
              { status: "BUSY" as AgentStatusType, label: "Busy", color: "text-blue-400" },
              { status: "IDLE" as AgentStatusType, label: "Idle", color: "text-amber-400" },
              { status: "ERROR" as AgentStatusType, label: "Error", color: "text-red-400" },
              { status: "OFFLINE" as AgentStatusType, label: "Offline", color: "text-gray-400" },
            ] as const
          ).map(({ status, label, color }) => (
            <div key={status} className="flex items-center gap-1.5 text-xs">
              <span className={cn("font-semibold", color)}>{statusCounts[status]}</span>
              <span className="text-[var(--muted-foreground)]">{label}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
