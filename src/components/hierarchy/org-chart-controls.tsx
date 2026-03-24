"use client";

import { motion } from "framer-motion";
import {
  ZoomIn,
  ZoomOut,
  Maximize,
  Expand,
  Shrink,
  Search,
  Filter,
} from "lucide-react";

export type Department = "All" | "Engineering" | "Marketing" | "Operations";

interface OrgChartControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitView: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  department: Department;
  onDepartmentChange: (dept: Department) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const departments: Department[] = ["All", "Engineering", "Marketing", "Operations"];

export function OrgChartControls({
  onZoomIn,
  onZoomOut,
  onFitView,
  onExpandAll,
  onCollapseAll,
  department,
  onDepartmentChange,
  searchQuery,
  onSearchChange,
}: OrgChartControlsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-center gap-3">
        {/* Zoom Controls */}
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-1">
          <ControlButton onClick={onZoomIn} title="Zoom In">
            <ZoomIn className="h-4 w-4" />
          </ControlButton>
          <ControlButton onClick={onZoomOut} title="Zoom Out">
            <ZoomOut className="h-4 w-4" />
          </ControlButton>
          <ControlButton onClick={onFitView} title="Fit View">
            <Maximize className="h-4 w-4" />
          </ControlButton>
        </div>

        {/* Expand / Collapse */}
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--background)] p-1">
          <ControlButton onClick={onExpandAll} title="Expand All">
            <Expand className="h-4 w-4" />
          </ControlButton>
          <ControlButton onClick={onCollapseAll} title="Collapse All">
            <Shrink className="h-4 w-4" />
          </ControlButton>
        </div>

        {/* Department Filter */}
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
          <Filter className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <select
            value={department}
            onChange={(e) => onDepartmentChange(e.target.value as Department)}
            className="bg-transparent text-sm text-[var(--foreground)] outline-none cursor-pointer"
          >
            {departments.map((dept) => (
              <option key={dept} value={dept} className="bg-[var(--card)] text-[var(--foreground)]">
                {dept === "All" ? "All Departments" : dept}
              </option>
            ))}
          </select>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5">
          <Search className="h-3.5 w-3.5 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder="Search agents..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-40 bg-transparent text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] outline-none"
          />
        </div>
      </div>
    </motion.div>
  );
}

function ControlButton({
  onClick,
  title,
  children,
}: {
  onClick: () => void;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="rounded-md p-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
    >
      {children}
    </button>
  );
}
