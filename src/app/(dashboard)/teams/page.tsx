"use client";
import { useTeams } from "@/hooks/use-agents";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, ChevronDown, ChevronUp, Bot, Loader2, Plus } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { cn, getInitials } from "@/lib/utils";
import { AgentStatusBadge } from "@/components/agents/agent-status-badge";

const DEPT_GRADIENTS: Record<string, string> = {
  executive: "from-violet-600 to-purple-600",
  engineering: "from-blue-600 to-cyan-600",
  marketing: "from-rose-600 to-pink-600",
  operations: "from-emerald-600 to-teal-600",
};

const DEPT_BORDER: Record<string, string> = {
  executive: "border-violet-500/30",
  engineering: "border-blue-500/30",
  marketing: "border-rose-500/30",
  operations: "border-emerald-500/30",
};

interface TeamMember { id: string; name: string; model: string; status: string }
interface Team { id: string; name: string; color: string; description: string; members: TeamMember[]; memberCount: number }

function TeamCard({ team }: { team: Team }) {
  const [expanded, setExpanded] = useState(false);
  const gradient = DEPT_GRADIENTS[team.id] || "from-violet-600 to-rose-600";
  const border = DEPT_BORDER[team.id] || "border-violet-500/30";
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className={cn("rounded-xl border bg-[var(--card)] shadow-sm overflow-hidden", border)}>
      {/* Header */}
      <div className={cn("bg-gradient-to-r px-6 py-4 text-white", gradient)}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold">{team.name}</h3>
            <p className="text-sm opacity-80">{team.description}</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
            <Users className="h-6 w-6" />
          </div>
        </div>
        <div className="mt-3 flex items-center gap-4 text-sm">
          <span className="font-semibold">{team.memberCount} agents</span>
          <span className="h-4 w-px bg-white/30" />
          <span className="opacity-80">Active</span>
        </div>
      </div>
      {/* Members */}
      <div className="p-4">
        <button onClick={() => setExpanded(!expanded)} className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors">
          <span>Team Members</span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
        {expanded && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mt-2 space-y-2">
            {team.members.map(member => (
              <div key={member.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2">
                <div className="flex items-center gap-3">
                  <div className={cn("flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white", gradient)}>
                    {getInitials(member.name)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">{member.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)] font-mono">{member.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-[var(--border)] bg-[var(--muted)]/50 px-2 py-0.5 text-[10px] font-mono text-[var(--muted-foreground)]">{member.model.split("/").pop()}</span>
                  <AgentStatusBadge status={(member.status?.toUpperCase() || "ACTIVE") as "ACTIVE"} />
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default function TeamsPage() {
  const { data, isLoading } = useTeams();
  const teams: Team[] = data?.teams || [];

  if (isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-violet-400" /></div>;

  return (
    <div>
      <PageHeader title="Teams" description="Agent teams organized by department — real data from OpenClaw"
        actions={<button className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90"><Plus className="h-4 w-4" />Create Team</button>}
      />

      {/* Summary */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap gap-3">
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2">
          <Bot className="h-4 w-4 text-violet-400" />
          <span className="text-xs text-[var(--muted-foreground)]">Total Agents</span>
          <span className="text-sm font-bold text-[var(--foreground)]">{teams.reduce((sum, t) => sum + t.memberCount, 0)}</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-2">
          <Users className="h-4 w-4 text-blue-400" />
          <span className="text-xs text-[var(--muted-foreground)]">Teams</span>
          <span className="text-sm font-bold text-[var(--foreground)]">{teams.length}</span>
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        {teams.map(team => <TeamCard key={team.id} team={team} />)}
      </div>
    </div>
  );
}
