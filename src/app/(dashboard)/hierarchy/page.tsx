"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { Expand, Shrink, Maximize, Search, Users, GitBranch } from "lucide-react";
import { ReactFlowProvider, type ReactFlowInstance } from "@xyflow/react";
import { PageHeader } from "@/components/shared/page-header";
import { OrgChart, getAllBranchIds } from "@/components/hierarchy/org-chart";
import { useAgents } from "@/hooks/use-agents";
import type { Department } from "@/components/hierarchy/org-chart-controls";

const departments: { value: Department; label: string }[] = [
  { value: "All", label: "All" },
  { value: "Engineering", label: "Engineering" },
  { value: "Marketing", label: "Marketing" },
  { value: "Operations", label: "Operations" },
];
const statusLegend = [
  { label: "Active", color: "bg-emerald-400" },
  { label: "Busy", color: "bg-blue-400" },
  { label: "Idle", color: "bg-amber-400" },
  { label: "Error", color: "bg-red-400" },
];
const departmentLegend = [
  { label: "Engineering", color: "bg-blue-400" },
  { label: "Marketing", color: "bg-rose-400" },
  { label: "Operations", color: "bg-green-400" },
  { label: "Executive", color: "bg-violet-400" },
];

export default function HierarchyPage() {
  const [department, setDepartment] = useState<Department>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedNodes, setCollapsedNodes] = useState<Set<string>>(new Set());
  const reactFlowRef = useRef<ReactFlowInstance | null>(null);
  const { data } = useAgents();
  const agents = (data?.agents || []) as { openclawId: string; name: string }[];

  const handleExpandAll = useCallback(() => setCollapsedNodes(new Set()), []);
  const handleCollapseAll = useCallback(() => setCollapsedNodes(getAllBranchIds(agents)), [agents]);
  const handleFitView = useCallback(() => { reactFlowRef.current?.fitView({ padding: 0.2, duration: 400 }); }, []);

  return (
    <div className="flex flex-col md:h-[calc(100vh-7rem)]">
      <PageHeader
        title="Organization Hierarchy"
        description="Real agent hierarchy — C-Suite to ICs, no VPs or Directors"
        actions={
          <div className="flex items-center gap-2">
            <button onClick={handleExpandAll} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]">
              <Expand className="h-4 w-4" /> Expand All
            </button>
            <button onClick={handleCollapseAll} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)]">
              <Shrink className="h-4 w-4" /> Collapse All
            </button>
            <button onClick={handleFitView} className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-3 py-2 text-sm font-medium text-white hover:opacity-90">
              <Maximize className="h-4 w-4" /> Fit View
            </button>
          </div>
        }
      />
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="mb-4 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-1">
              {departments.map(dept => (
                <button key={dept.value} onClick={() => setDepartment(dept.value)}
                  className={["relative rounded-md px-3 py-1.5 text-sm font-medium transition-all", department === dept.value ? "bg-violet-600 text-white shadow-sm" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--muted)]"].join(" ")}>
                  {dept.label}
                </button>
              ))}
            </div>
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 sm:flex-none">
              <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
              <input type="text" placeholder="Search agents..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none sm:w-48" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
              <Users className="h-4 w-4" />
              <span className="font-medium text-[var(--foreground)]">{agents.length}</span>
              <span>agents</span>
            </div>
            <div className="h-4 w-px bg-[var(--border)]" />
            <div className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)]">
              <GitBranch className="h-4 w-4" />
              <span className="font-medium text-[var(--foreground)]">4</span>
              <span>departments</span>
            </div>
          </div>
        </div>
      </motion.div>
      <div className="min-h-[400px] flex-1 md:min-h-0">
        <ReactFlowProvider>
          <OrgChart department={department} searchQuery={searchQuery} collapsedNodes={collapsedNodes} onCollapsedChange={setCollapsedNodes} reactFlowRef={reactFlowRef} />
        </ReactFlowProvider>
      </div>
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
        className="mt-4 rounded-xl border border-[var(--border)] bg-[var(--card)] px-5 py-3 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Status</span>
            {statusLegend.map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className={["h-2.5 w-2.5 rounded-full", item.color].join(" ")} />
                <span className="text-xs text-[var(--muted-foreground)]">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Department</span>
            {departmentLegend.map(item => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className={["h-2.5 w-2.5 rounded-full", item.color].join(" ")} />
                <span className="text-xs text-[var(--muted-foreground)]">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}