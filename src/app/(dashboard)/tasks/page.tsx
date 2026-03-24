"use client";
import { useTasks, useCreateTask, useAgents } from "@/hooks/use-agents";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, LayoutGrid, List, Calendar, ChevronDown, MoreHorizontal, CheckCircle2, X, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { KanbanColumn } from "@/components/tasks/kanban-column";
import { cn, getInitials } from "@/lib/utils";
import type { Task, TaskPriority, TaskStatus, TaskType } from "@/components/tasks/task-card";

type ViewMode = "kanban" | "list" | "calendar";

const columns: { status: TaskStatus; title: string; colorDot: string }[] = [
  { status: "BACKLOG", title: "Backlog", colorDot: "bg-gray-400" },
  { status: "TODO", title: "To Do", colorDot: "bg-blue-500" },
  { status: "IN_PROGRESS", title: "In Progress", colorDot: "bg-amber-500" },
  { status: "IN_REVIEW", title: "In Review", colorDot: "bg-purple-500" },
  { status: "COMPLETED", title: "Done", colorDot: "bg-green-500" },
];

const priorityOptions: { value: TaskPriority | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Priorities" },
  { value: "CRITICAL", label: "Critical" },
  { value: "HIGH", label: "High" },
  { value: "MEDIUM", label: "Medium" },
  { value: "LOW", label: "Low" },
];

const typeOptions: { value: TaskType | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Types" },
  { value: "Bug", label: "Bug" },
  { value: "Feature", label: "Feature" },
  { value: "Research", label: "Research" },
  { value: "Audit", label: "Audit" },
  { value: "Deployment", label: "Deployment" },
  { value: "Marketing", label: "Marketing" },
  { value: "Content", label: "Content" },
];

const priorityDotColors: Record<TaskPriority, string> = {
  CRITICAL: "bg-red-500", HIGH: "bg-orange-500", MEDIUM: "bg-amber-400", LOW: "bg-green-500",
};

const statusBadgeColors: Record<TaskStatus, { bg: string; text: string }> = {
  BACKLOG: { bg: "bg-gray-500/10", text: "text-gray-400" },
  TODO: { bg: "bg-blue-500/10", text: "text-blue-400" },
  IN_PROGRESS: { bg: "bg-amber-500/10", text: "text-amber-400" },
  IN_REVIEW: { bg: "bg-purple-500/10", text: "text-purple-400" },
  DONE: { bg: "bg-green-500/10", text: "text-green-400" },
};

const statusLabels: Record<TaskStatus, string> = {
  BACKLOG: "Backlog", TODO: "To Do", IN_PROGRESS: "In Progress", IN_REVIEW: "In Review", COMPLETED: "Done",
};

const typeBadgeColors: Record<TaskType, { bg: string; text: string }> = {
  Bug: { bg: "bg-red-500/10", text: "text-red-400" },
  Feature: { bg: "bg-violet-500/10", text: "text-violet-400" },
  Research: { bg: "bg-cyan-500/10", text: "text-cyan-400" },
  Audit: { bg: "bg-amber-500/10", text: "text-amber-400" },
  Deployment: { bg: "bg-blue-500/10", text: "text-blue-400" },
  Marketing: { bg: "bg-rose-500/10", text: "text-rose-400" },
  Content: { bg: "bg-emerald-500/10", text: "text-emerald-400" },
};

const avatarGradients = [
  "from-violet-500 to-rose-500","from-blue-500 to-cyan-500","from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-500","from-pink-500 to-purple-500","from-indigo-500 to-blue-500",
];

function getAvatarGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return avatarGradients[Math.abs(hash) % avatarGradients.length];
}

function FilterDropdown({ label, options, value, onChange }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (v: string) => void; }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className={cn("flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium transition-colors hover:bg-[var(--muted)]", value !== options[0].value ? "text-[var(--foreground)] border-violet-500/40" : "text-[var(--muted-foreground)]")}>
        {options.find(o => o.value === value)?.label || label}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>
      {open && (<>
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="absolute left-0 top-full z-50 mt-1 w-48 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-lg">
          {options.map(opt => (
            <button key={opt.value} onClick={() => { onChange(opt.value); setOpen(false); }} className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors", value === opt.value ? "bg-violet-500/10 text-[var(--foreground)]" : "text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]")}>
              {opt.label}
            </button>
          ))}
        </motion.div>
      </>)}
    </div>
  );
}

/* ─── Create Task Modal ─────────────────────────────────────────── */
function CreateTaskModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createTask = useCreateTask();
  const { data: agentsData } = useAgents();
  const agents = agentsData?.agents || [];
  const [form, setForm] = useState({ title: "", description: "", priority: "MEDIUM", type: "GENERAL", assigneeId: "", dueAt: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    await createTask.mutateAsync({ ...form, dueAt: form.dueAt || undefined });
    setForm({ title: "", description: "", priority: "MEDIUM", type: "GENERAL", assigneeId: "", dueAt: "" });
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--foreground)]">Create Task</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Title *</label>
            <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
              placeholder="Task title..." className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3}
              placeholder="Optional description..." className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Priority</label>
              <select value={form.priority} onChange={e => setForm(p => ({ ...p, priority: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                {["CRITICAL","HIGH","MEDIUM","LOW"].map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Type</label>
              <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                {["GENERAL","DEVELOPMENT","MARKETING","OPERATIONS","SECURITY_AUDIT","CODE_REVIEW","CONTENT","RESEARCH","DEPLOYMENT"].map(t => <option key={t} value={t}>{t.replace("_"," ")}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Assignee</label>
              <select value={form.assigneeId} onChange={e => setForm(p => ({ ...p, assigneeId: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                <option value="">Unassigned</option>
                {agents.map((a: { id: string; openclawId?: string; name: string }) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Due Date</label>
              <input type="date" value={form.dueAt} onChange={e => setForm(p => ({ ...p, dueAt: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]">Cancel</button>
            <button type="submit" disabled={createTask.isPending} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
              {createTask.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Create Task
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

/* ─── Main Page ─────────────────────────────────────────────────── */
export default function TasksPage() {
  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [searchQuery, setSearchQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("All Assignees");
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useTasks();
  const { data: agentsData } = useAgents();
  const agents = agentsData?.agents || [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allTasks: Task[] = (data?.tasks || []).map((t: any) => ({
    id: t.id, title: t.title,
    priority: (t.priority || "MEDIUM") as TaskPriority,
    status: (t.status === "PENDING" ? "TODO" : t.status === "COMPLETED" ? "COMPLETED" : t.status === "BLOCKED" ? "IN_REVIEW" : t.status) as TaskStatus,
    type: (t.type || "Feature") as TaskType,
    assignee: t.assignee?.name || "Unassigned",
    dueDate: t.dueAt ? new Date(t.dueAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }) : undefined,
    subtasks: t._count?.subtasks ? { done: 0, total: t._count.subtasks } : undefined,
  }));

  const assigneeOptions = useMemo(() => {
    const names = ["All Assignees", ...agents.map((a: { name: string }) => a.name)];
    return [...new Set(names)];
  }, [agents]);

  const filteredTasks = useMemo(() => {
    return allTasks.filter(task => {
      if (searchQuery && !task.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (priorityFilter !== "ALL" && task.priority !== priorityFilter) return false;
      if (typeFilter !== "ALL" && task.type !== typeFilter) return false;
      if (assigneeFilter !== "All Assignees" && task.assignee !== assigneeFilter) return false;
      return true;
    });
  }, [allTasks, searchQuery, priorityFilter, typeFilter, assigneeFilter]);

  const stats = useMemo(() => {
    const total = allTasks.length, done = allTasks.filter(t => t.status === "COMPLETED").length;
    const critical = allTasks.filter(t => t.priority === "CRITICAL").length;
    const high = allTasks.filter(t => t.priority === "HIGH").length;
    const medium = allTasks.filter(t => t.priority === "MEDIUM").length;
    const low = allTasks.filter(t => t.priority === "LOW").length;
    return { total, done, critical, high, medium, low, completionRate: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [allTasks]);

  const hasActiveFilters = searchQuery || priorityFilter !== "ALL" || typeFilter !== "ALL" || assigneeFilter !== "All Assignees";

  if (isLoading) return (
    <div className="flex items-center justify-center py-32">
      <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
    </div>
  );

  return (
    <div className="flex min-h-0 flex-col sm:h-[calc(100vh-7rem)]">
      <CreateTaskModal open={showCreate} onClose={() => setShowCreate(false)} />
      <PageHeader title="Task Board" description="Real tasks managed across your agent workforce"
        actions={<button onClick={() => setShowCreate(true)} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition-all hover:brightness-110"><Plus className="h-4 w-4" />Create Task</button>}
      />

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="mb-4 flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center rounded-lg border border-[var(--border)] bg-[var(--card)] p-0.5">
          {([["kanban", LayoutGrid, "Kanban"], ["list", List, "List"], ["calendar", Calendar, "Calendar"]] as const).map(([mode, Icon, label]) => (
            <button key={mode} onClick={() => setViewMode(mode as ViewMode)} className={cn("flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all", viewMode === mode ? "bg-violet-500/15 text-violet-400" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}>
              <Icon className="h-3.5 w-3.5" />{label}
            </button>
          ))}
        </div>
        <div className="h-6 w-px bg-[var(--border)]" />
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input type="text" placeholder="Search tasks..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="h-8 w-40 sm:w-56 rounded-lg border border-[var(--border)] bg-[var(--background)] pl-8 pr-3 text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-violet-500/50 focus:outline-none" />
        </div>
        <FilterDropdown label="Priority" options={priorityOptions.map(o => ({ value: o.value, label: o.label }))} value={priorityFilter} onChange={setPriorityFilter} />
        <FilterDropdown label="Assignee" options={assigneeOptions.map(a => ({ value: a, label: a }))} value={assigneeFilter} onChange={setAssigneeFilter} />
        <FilterDropdown label="Type" options={typeOptions.map(o => ({ value: o.value, label: o.label }))} value={typeFilter} onChange={setTypeFilter} />
        {hasActiveFilters && (
          <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} onClick={() => { setSearchQuery(""); setPriorityFilter("ALL"); setTypeFilter("ALL"); setAssigneeFilter("All Assignees"); }}
            className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-violet-400 hover:bg-violet-500/10"><X className="h-3 w-3" />Clear</motion.button>
        )}
      </motion.div>

      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {viewMode === "kanban" && (
            <motion.div key="kanban" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex h-full gap-4 overflow-x-auto pb-2">
              {columns.map(col => <KanbanColumn key={col.status} status={col.status} title={col.title} colorDot={col.colorDot} tasks={filteredTasks.filter(t => t.status === col.status)} />)}
            </motion.div>
          )}
          {viewMode === "list" && (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="h-full overflow-auto rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
              <div className="sticky top-0 z-10 grid grid-cols-[28px_1fr_auto] gap-2 border-b border-[var(--border)] bg-[var(--card)] px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] sm:grid-cols-[40px_1fr_110px_130px_40px] lg:grid-cols-[40px_1fr_120px_140px_100px_80px_40px]">
                <span>Pri</span><span>Title</span><span>Status</span><span className="hidden sm:block">Assignee</span><span className="hidden lg:block">Type</span><span className="hidden lg:block">Due</span><span className="hidden lg:block" />
              </div>
              <div className="divide-y divide-[var(--border)]">
                {filteredTasks.map((task, index) => (
                  <motion.div key={task.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.03 }}
                    className="grid grid-cols-[28px_1fr_auto] gap-2 px-3 py-3 text-sm transition-colors hover:bg-[var(--muted)]/50 sm:grid-cols-[40px_1fr_110px_130px_40px] sm:gap-3 lg:grid-cols-[40px_1fr_120px_140px_100px_80px_40px]">
                    <div className="flex items-center"><span className={cn("h-2.5 w-2.5 rounded-full", priorityDotColors[task.priority])} /></div>
                    <div className="flex items-center"><span className="truncate text-sm font-medium text-[var(--foreground)]">{task.title}</span></div>
                    <div className="flex items-center"><span className={cn("rounded-md px-2 py-0.5 text-[10px] font-semibold", statusBadgeColors[task.status].bg, statusBadgeColors[task.status].text)}>{statusLabels[task.status]}</span></div>
                    <div className="hidden sm:flex items-center gap-2">
                      <div className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[8px] font-bold text-white", getAvatarGradient(task.assignee))}>{getInitials(task.assignee)}</div>
                      <span className="truncate text-xs text-[var(--muted-foreground)]">{task.assignee}</span>
                    </div>
                    <div className="hidden lg:flex items-center"><span className={cn("rounded-md px-2 py-0.5 text-[10px] font-semibold", typeBadgeColors[task.type].bg, typeBadgeColors[task.type].text)}>{task.type}</span></div>
                    <div className="hidden lg:flex items-center text-xs text-[var(--muted-foreground)]">{task.dueDate}</div>
                    <div className="hidden lg:flex items-center"><button className="rounded-md p-1 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"><MoreHorizontal className="h-3.5 w-3.5" /></button></div>
                  </motion.div>
                ))}
                {filteredTasks.length === 0 && <div className="flex items-center justify-center py-12 text-sm text-[var(--muted-foreground)]">No tasks found. Create your first task!</div>}
              </div>
            </motion.div>
          )}
          {viewMode === "calendar" && (
            <motion.div key="calendar" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex h-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-rose-500 shadow-lg"><Calendar className="h-8 w-8 text-white" /></div>
                <h3 className="text-lg font-bold text-[var(--foreground)]">Calendar View</h3>
                <p className="max-w-sm text-sm text-[var(--muted-foreground)]">Calendar view coming soon. Visualize task deadlines on an interactive timeline.</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-3 shadow-sm sm:px-6">
        <div className="flex flex-wrap items-center gap-3 sm:gap-6">
          <div className="flex items-center gap-2"><LayoutGrid className="h-4 w-4 text-[var(--muted-foreground)]" /><span className="text-xs text-[var(--muted-foreground)]">Total</span><span className="text-sm font-bold text-[var(--foreground)]">{stats.total}</span></div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-red-500" /><span className="text-xs font-bold text-red-400">{stats.critical}</span></div>
            <div className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-orange-500" /><span className="text-xs font-bold text-orange-400">{stats.high}</span></div>
            <div className="hidden sm:flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /><span className="text-xs font-bold text-amber-400">{stats.medium}</span></div>
            <div className="hidden sm:flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500" /><span className="text-xs font-bold text-green-400">{stats.low}</span></div>
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <CheckCircle2 className="hidden sm:block h-4 w-4 text-green-400" />
          <span className="hidden sm:block text-xs text-[var(--muted-foreground)]">Done</span>
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-16 sm:w-24 overflow-hidden rounded-full bg-[var(--muted)]">
              <motion.div initial={{ width: 0 }} animate={{ width: `${stats.completionRate}%` }} transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }} className="h-full rounded-full bg-gradient-to-r from-violet-500 to-green-500" />
            </div>
            <span className="text-sm font-bold text-[var(--foreground)]">{stats.completionRate}%</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
