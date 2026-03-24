"use client";
import { useWorkflows, useCreateWorkflow, useAgents } from "@/hooks/use-agents";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Filter, ChevronDown, Workflow, X, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { WorkflowCard, type WorkflowCardData, type WorkflowStatus } from "@/components/workflows/workflow-card";

type DeptFilter = "All" | "Engineering" | "Marketing" | "Operations";
type StatusFilter = "All" | WorkflowStatus;

const departments: DeptFilter[] = ["All", "Engineering", "Marketing", "Operations"];
const statuses: { value: StatusFilter; label: string }[] = [
  { value: "All", label: "All Status" }, { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" }, { value: "DRAFT", label: "Draft" },
];

/* ─── Create Workflow Modal ─────────────────────────────────────── */
function CreateWorkflowModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const createWorkflow = useCreateWorkflow();
  const { data: agentsData } = useAgents();
  const agents = agentsData?.agents || [];
  const [form, setForm] = useState({ name: "", description: "", department: "Engineering", trigger: "MANUAL" });
  const [steps, setSteps] = useState<{ agentId: string; action: string }[]>([{ agentId: "", action: "" }]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const validSteps = steps.filter(s => s.agentId && s.action);
    await createWorkflow.mutateAsync({ ...form, steps: validSteps });
    setForm({ name: "", description: "", department: "Engineering", trigger: "MANUAL" });
    setSteps([{ agentId: "", action: "" }]);
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold text-[var(--foreground)]">Create Workflow</h2>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Name *</label>
            <input required value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Workflow name..." className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Description</label>
            <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={2} placeholder="What does this workflow do?" className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Department</label>
              <select value={form.department} onChange={e => setForm(p => ({ ...p, department: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                {["Engineering","Marketing","Operations","Executive"].map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Trigger</label>
              <select value={form.trigger} onChange={e => setForm(p => ({ ...p, trigger: e.target.value }))} className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                {["MANUAL","SCHEDULED","EVENT"].map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-medium text-[var(--muted-foreground)]">Steps</label>
              <button type="button" onClick={() => setSteps(p => [...p, { agentId: "", action: "" }])} className="text-xs text-violet-400 hover:text-violet-300">+ Add Step</button>
            </div>
            <div className="space-y-2">
              {steps.map((step, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-[10px] font-bold text-violet-400">{i+1}</span>
                  <select value={step.agentId} onChange={e => setSteps(p => p.map((s,j) => j===i ? {...s, agentId: e.target.value} : s))} className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs text-[var(--foreground)]">
                    <option value="">Select Agent</option>
                    {agents.map((a: { id: string; name: string }) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                  <input value={step.action} onChange={e => setSteps(p => p.map((s,j) => j===i ? {...s, action: e.target.value} : s))} placeholder="Action..." className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-xs text-[var(--foreground)] focus:outline-none" />
                  {steps.length > 1 && <button type="button" onClick={() => setSteps(p => p.filter((_,j) => j!==i))} className="text-[var(--muted-foreground)] hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>}
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]">Cancel</button>
            <button type="submit" disabled={createWorkflow.isPending} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
              {createWorkflow.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Create
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

/* ─── Page ──────────────────────────────────────────────────────── */
export default function WorkflowsPage() {
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState<DeptFilter>("All");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [deptOpen, setDeptOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [showCreate, setShowCreate] = useState(false);

  const { data, isLoading } = useWorkflows();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const allWorkflows: WorkflowCardData[] = (data?.workflows || []).map((w: any) => ({
    id: w.id, name: w.name, description: w.description || "",
    status: (w.status || "DRAFT") as WorkflowStatus,
    stepCount: w.steps?.length || 0,
    steps: (w.steps || []).map((s: { name?: string; action?: string; status?: string }, i: number) => ({
      name: s.name || s.action || `Step ${i+1}`,
      status: s.status === "completed" ? "completed" : i === 0 && w.status === "ACTIVE" ? "active" : "pending",
    })),
    department: w.department || "Engineering",
    lastRun: w.lastRunAt ? new Date(w.lastRunAt).toLocaleDateString() : "Never",
    successRate: w.successRate || 0,
    trigger: (w.trigger || "MANUAL") as WorkflowCardData["trigger"],
  }));

  const filtered = useMemo(() => allWorkflows.filter(w => {
    if (search && !w.name.toLowerCase().includes(search.toLowerCase()) && !w.description.toLowerCase().includes(search.toLowerCase())) return false;
    if (deptFilter !== "All" && w.department !== deptFilter) return false;
    if (statusFilter !== "All" && w.status !== statusFilter) return false;
    return true;
  }), [allWorkflows, search, deptFilter, statusFilter]);

  const hasActiveFilters = search.length > 0 || deptFilter !== "All" || statusFilter !== "All";
  const activeCount = allWorkflows.filter(w => w.status === "ACTIVE").length;
  const pausedCount = allWorkflows.filter(w => w.status === "PAUSED").length;
  const draftCount = allWorkflows.filter(w => w.status === "DRAFT").length;

  if (isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-violet-400" /></div>;

  return (
    <div>
      <CreateWorkflowModal open={showCreate} onClose={() => setShowCreate(false)} />
      <PageHeader title="Workflows" description="Real-time workflow orchestration for your agent team"
        actions={<button onClick={() => setShowCreate(true)} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white shadow-md shadow-violet-500/20 hover:opacity-90"><Plus className="h-4 w-4" />Create Workflow</button>}
      />

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-4 flex flex-wrap items-center gap-3">
        {[{ label: "Total", count: allWorkflows.length, icon: <Workflow className="h-4 w-4 text-violet-400" />, dot: null },
          { label: "Active", count: activeCount, dot: "bg-emerald-500 animate-pulse" },
          { label: "Paused", count: pausedCount, dot: "bg-amber-500" },
          { label: "Draft", count: draftCount, dot: "bg-gray-500" },
        ].map(({ label, count, icon, dot }) => (
          <div key={label} className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2">
            {icon || <span className={cn("h-2 w-2 rounded-full", dot as string)} />}
            <span className="text-xs text-[var(--muted-foreground)]">{label}</span>
            <span className="text-sm font-bold text-[var(--foreground)]">{count}</span>
          </div>
        ))}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input type="text" placeholder="Search workflows..." value={search} onChange={e => setSearch(e.target.value)} className="h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--background)] pl-8 pr-3 text-xs text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none sm:w-64" />
        </div>

        <div className="relative">
          <button onClick={() => { setDeptOpen(!deptOpen); setStatusOpen(false); }} className={cn("flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium hover:bg-[var(--muted)]", deptFilter !== "All" ? "text-[var(--foreground)] border-violet-500/40" : "text-[var(--muted-foreground)]")}>
            <Filter className="h-3 w-3" />{deptFilter === "All" ? "Department" : deptFilter}<ChevronDown className={cn("h-3 w-3 transition-transform", deptOpen && "rotate-180")} />
          </button>
          {deptOpen && (<><div className="fixed inset-0 z-40" onClick={() => setDeptOpen(false)} /><motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="absolute left-0 top-full z-50 mt-1 w-44 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-lg">
            {departments.map(d => <button key={d} onClick={() => { setDeptFilter(d); setDeptOpen(false); }} className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors", deptFilter===d?"bg-violet-500/10 text-[var(--foreground)]":"text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>{d}</button>)}
          </motion.div></>)}
        </div>

        <div className="relative">
          <button onClick={() => { setStatusOpen(!statusOpen); setDeptOpen(false); }} className={cn("flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs font-medium hover:bg-[var(--muted)]", statusFilter !== "All" ? "text-[var(--foreground)] border-violet-500/40" : "text-[var(--muted-foreground)]")}>
            {statusFilter === "All" ? "Status" : statuses.find(s => s.value===statusFilter)?.label}<ChevronDown className={cn("h-3 w-3 transition-transform", statusOpen && "rotate-180")} />
          </button>
          {statusOpen && (<><div className="fixed inset-0 z-40" onClick={() => setStatusOpen(false)} /><motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="absolute left-0 top-full z-50 mt-1 w-44 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-lg">
            {statuses.map(s => <button key={s.value} onClick={() => { setStatusFilter(s.value); setStatusOpen(false); }} className={cn("flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-xs transition-colors", statusFilter===s.value?"bg-violet-500/10 text-[var(--foreground)]":"text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>{s.label}</button>)}
          </motion.div></>)}
        </div>

        {hasActiveFilters && <motion.button initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} onClick={() => { setSearch(""); setDeptFilter("All"); setStatusFilter("All"); }} className="flex items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-medium text-violet-400 hover:bg-violet-500/10"><X className="h-3 w-3" />Clear</motion.button>}
      </motion.div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((workflow, i) => <WorkflowCard key={workflow.id} workflow={workflow} index={i} />)}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] py-16">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--muted)]"><Workflow className="h-7 w-7 text-[var(--muted-foreground)]" /></div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">No workflows yet</h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">{hasActiveFilters ? "Try adjusting your filters" : "Create your first workflow to get started"}</p>
          <button onClick={() => setShowCreate(true)} className="mt-4 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-xs font-medium text-white hover:opacity-90">Create Workflow</button>
        </motion.div>
      )}
    </div>
  );
}
