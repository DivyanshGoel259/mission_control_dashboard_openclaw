"use client";

import { useState, useMemo, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Zap,
  Timer,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  MessageSquare,
  Send,
  Cpu,
  Plus,
  Pencil,
  Brain,
  Code2,
  PenTool,
  BarChart3,
  Sparkles,
  MessageCircle,
  ClipboardList,
  Eye,
  Activity,
  FileText,
  Shield,
  Server,
  ChevronRight,
  X,
  Plug,
  Link2,
  CheckCircle,
  Loader2,
  Users,
  ExternalLink,
  Calendar,
} from "lucide-react";
import { cn, getInitials, formatRelativeTime, formatDate } from "@/lib/utils";
import { AgentStatusBadge, type AgentStatusType } from "@/components/agents/agent-status-badge";
import { AgentDetailHeader } from "@/components/agents/agent-detail-header";
import { AgentCard, type AgentCardProps } from "@/components/agents/agent-card";
import { AVAILABLE_MODELS } from "@/config/models";
import { useAgent } from "@/hooks/use-agents";
import { AVAILABLE_INTEGRATIONS } from "@/lib/openclaw-client";

// ─── Types ─────────────────────────────────────────────────────────────────────

type TabId = "overview" | "tasks" | "communications" | "sub-agents" | "logs" | "model-config" | "integrations";

interface AgentData {
  id: string;
  name: string;
  slug: string;
  role: string;
  status: AgentStatusType;
  teamName: string;
  teamColor: string;
  department: string;
  description: string;
  taskCount: number;
  childCount: number;
  lastActiveAt: string;
  tasksCompleted: number;
  activeTasks: number;
  uptime: string;
  avgResponseTime: string;
  modelConfigs: {
    id: string;
    capability: string;
    provider: string;
    modelId: string;
    temperature: number;
    maxTokens: number;
  }[];
}

// ─── Mock Data ─────────────────────────────────────────────────────────────────

// ─── Helper Components ─────────────────────────────────────────────────────────

const capabilityIcons: Record<string, React.ElementType> = {
  REASONING: Brain,
  CODING: Code2,
  WRITING: PenTool,
  ANALYSIS: BarChart3,
  CREATIVE: Sparkles,
  CONVERSATION: MessageCircle,
  PLANNING: ClipboardList,
  REVIEW: Eye,
};

const capabilityColors: Record<string, string> = {
  REASONING: "text-violet-400 bg-violet-500/10",
  CODING: "text-emerald-400 bg-emerald-500/10",
  WRITING: "text-rose-400 bg-rose-500/10",
  ANALYSIS: "text-blue-400 bg-blue-500/10",
  CREATIVE: "text-amber-400 bg-amber-500/10",
  CONVERSATION: "text-cyan-400 bg-cyan-500/10",
  PLANNING: "text-indigo-400 bg-indigo-500/10",
  REVIEW: "text-teal-400 bg-teal-500/10",
};

const providerColors: Record<string, { label: string; color: string; bg: string }> = {
  ANTHROPIC: { label: "Anthropic", color: "text-orange-400", bg: "bg-orange-500/10" },
  OPENAI: { label: "OpenAI", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  GOOGLE: { label: "Google", color: "text-blue-400", bg: "bg-blue-500/10" },
};

const timelineTypeColors: Record<string, { icon: React.ElementType; color: string }> = {
  task: { icon: CheckCircle2, color: "text-emerald-400" },
  communication: { icon: MessageSquare, color: "text-blue-400" },
  approval: { icon: Shield, color: "text-violet-400" },
  config: { icon: Cpu, color: "text-amber-400" },
  alert: { icon: AlertTriangle, color: "text-red-400" },
};

const logLevelColors: Record<string, string> = {
  INFO: "text-blue-400 bg-blue-500/10",
  WARN: "text-amber-400 bg-amber-500/10",
  ERROR: "text-red-400 bg-red-500/10",
};

// ─── Tabs Config ───────────────────────────────────────────────────────────────

const TABS: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: Activity },
  { id: "tasks", label: "Tasks", icon: ClipboardList },
  { id: "communications", label: "Communications", icon: MessageSquare },
  { id: "sub-agents", label: "Sub-Agents", icon: Server },
  { id: "logs", label: "Logs", icon: FileText },
  { id: "model-config", label: "Model Config", icon: Cpu },
  { id: "integrations", label: "Integrations", icon: Plug },
];


/* ─── Integrations Panel ────────────────────────────────────────── */
const PANEL_INTEGRATIONS = [
  { id: "telegram", name: "Telegram", category: "communication", icon: "💬", description: "Send/receive messages via Telegram bot", configFields: [{ key: "botToken", label: "Bot Token", type: "password" }] },
  { id: "slack", name: "Slack", category: "communication", icon: "🔷", description: "Connect to Slack workspace", configFields: [{ key: "botToken", label: "Bot Token", type: "password" }, { key: "appToken", label: "App Token", type: "password" }] },
  { id: "discord", name: "Discord", category: "communication", icon: "🎮", description: "Connect to Discord server", configFields: [{ key: "botToken", label: "Bot Token", type: "password" }] },
  { id: "email", name: "Gmail", category: "communication", icon: "📧", description: "Send/receive emails via Gmail", configFields: [{ key: "credentials", label: "OAuth JSON", type: "password" }] },
  { id: "github", name: "GitHub", category: "development", icon: "🐙", description: "Manage repos, PRs, issues", configFields: [{ key: "token", label: "Personal Access Token", type: "password" }] },
  { id: "jira", name: "Jira", category: "development", icon: "📋", description: "Track tasks and sprints", configFields: [{ key: "url", label: "Jira URL", type: "text" }, { key: "token", label: "API Token", type: "password" }] },
  { id: "notion", name: "Notion", category: "storage", icon: "📝", description: "Knowledge base and docs", configFields: [{ key: "token", label: "Integration Token", type: "password" }] },
  { id: "google-drive", name: "Google Drive", category: "storage", icon: "💾", description: "File storage and sharing", configFields: [{ key: "credentials", label: "OAuth Credentials", type: "password" }] },
  { id: "twitter", name: "Twitter/X", category: "marketing", icon: "🐦", description: "Post tweets, monitor mentions", configFields: [{ key: "apiKey", label: "API Key", type: "password" }, { key: "apiSecret", label: "API Secret", type: "password" }] },
  { id: "linkedin", name: "LinkedIn", category: "marketing", icon: "💼", description: "Post updates, manage company page", configFields: [{ key: "accessToken", label: "Access Token", type: "password" }] },
  { id: "google-analytics", name: "Google Analytics", category: "analytics", icon: "📊", description: "Track website metrics", configFields: [{ key: "propertyId", label: "Property ID", type: "text" }, { key: "credentials", label: "Service Account JSON", type: "password" }] },
  { id: "openai", name: "OpenAI", category: "ai_ml", icon: "🤖", description: "GPT models, DALL-E, Whisper", configFields: [{ key: "apiKey", label: "API Key", type: "password" }] },
  { id: "anthropic", name: "Anthropic", category: "ai_ml", icon: "✨", description: "Claude models", configFields: [{ key: "apiKey", label: "API Key", type: "password" }] },
  { id: "google-ai", name: "Google AI", category: "ai_ml", icon: "⚡", description: "Gemini models", configFields: [{ key: "apiKey", label: "API Key", type: "password" }] },
];

const CATEGORY_LABELS: Record<string, string> = { communication: "Communication", development: "Development", storage: "Storage", marketing: "Marketing", analytics: "Analytics", ai_ml: "AI / ML" };

function ConnectModal({ integration, agentId, onClose, onSaved }: { integration: typeof PANEL_INTEGRATIONS[0]; agentId: string; onClose: () => void; onSaved: () => void }) {
  const [fields, setFields] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault(); setSaving(true);
    try {
      await fetch(`/api/agents/${agentId}/integrations`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ integrationId: integration.id, config: fields }) });
      onSaved(); onClose();
    } finally { setSaving(false); }
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center gap-3">
          <span className="text-3xl">{integration.icon}</span>
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)]">Connect {integration.name}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">{integration.description}</p>
          </div>
          <button onClick={onClose} className="ml-auto rounded-lg p-1 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><X className="h-4 w-4" /></button>
        </div>
        <form onSubmit={handleSave} className="space-y-3">
          {integration.configFields.map(f => (
            <div key={f.key}>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">{f.label}</label>
              <input type={f.type} value={fields[f.key] || ""} onChange={e => setFields(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.type === "password" ? "••••••••••••" : f.label} required
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none" />
            </div>
          ))}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]">Cancel</button>
            <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />} Connect
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function IntegrationsPanel({ agentId }: { agentId: string; agentRole?: string }) {
  const [connected, setConnected] = useState<Record<string, { connectedAt: string }>>({});
  const [selected, setSelected] = useState<typeof PANEL_INTEGRATIONS[0] | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");

  const loadConnected = async () => {
    const res = await fetch(`/api/agents/${agentId}/integrations`);
    const data = await res.json();
    setConnected(data.integrations || {});
  };

  useState(() => { loadConnected(); });

  const disconnect = async (integrationId: string) => {
    await fetch(`/api/agents/${agentId}/integrations`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ integrationId }) });
    loadConnected();
  };

  const categories = ["all", ...Object.keys(CATEGORY_LABELS)];
  const filtered = activeCategory === "all" ? PANEL_INTEGRATIONS : PANEL_INTEGRATIONS.filter(i => i.category === activeCategory);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      {selected && <ConnectModal integration={selected} agentId={agentId} onClose={() => setSelected(null)} onSaved={loadConnected} />}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Plug className="h-5 w-5 text-violet-400" />
          <h3 className="text-lg font-bold text-[var(--foreground)]">App Connections</h3>
          <span className="ml-2 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-400">{Object.keys(connected).length} connected</span>
        </div>
        <p className="mb-5 text-sm text-[var(--muted-foreground)]">Connect external applications so this agent can work autonomously. Credentials are stored securely in the agent&apos;s workspace.</p>

        {/* Category tabs */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {categories.map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)} className={cn("shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all capitalize", activeCategory === cat ? "border-violet-500/50 bg-violet-500/10 text-[var(--foreground)]" : "border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] hover:bg-[var(--muted)]")}>
              {cat === "all" ? "All" : CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>

        {/* Integration cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((integration, i) => {
            const isConnected = !!connected[integration.id];
            return (
              <motion.div key={integration.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={cn("relative rounded-xl border p-4 transition-all cursor-pointer", isConnected ? "border-emerald-500/40 bg-emerald-500/5" : "border-[var(--border)] bg-[var(--background)] hover:border-violet-500/40 hover:shadow-md")}>
                <div className="mb-3 flex items-start justify-between">
                  <span className="text-2xl">{integration.icon}</span>
                  {isConnected ? (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                      <CheckCircle className="h-3 w-3" /> Connected
                    </span>
                  ) : (
                    <span className="rounded-full border border-[var(--border)] bg-[var(--background)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]">{CATEGORY_LABELS[integration.category]}</span>
                  )}
                </div>
                <h4 className="mb-1 text-sm font-semibold text-[var(--foreground)]">{integration.name}</h4>
                <p className="mb-4 text-xs text-[var(--muted-foreground)] leading-relaxed">{integration.description}</p>
                {isConnected ? (
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-[var(--muted-foreground)]">Since {new Date(connected[integration.id].connectedAt).toLocaleDateString()}</span>
                    <button onClick={() => disconnect(integration.id)} className="rounded-lg border border-red-500/30 px-2.5 py-1 text-[10px] font-medium text-red-400 hover:bg-red-500/10 transition-colors">Disconnect</button>
                  </div>
                ) : (
                  <button onClick={() => setSelected(integration)} className="w-full flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 py-2 text-xs font-medium text-white hover:opacity-90 transition-opacity">
                    <Plug className="h-3.5 w-3.5" /> Connect
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
// ─── Page Component ────────────────────────────────────────────────────────────

export default function AgentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const agentId = params.id as string;
  const { data: apiAgent, isLoading: agentLoading } = useAgent(agentId);
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  // Build agent data from API response
  const agent = useMemo(() => {
    if (!apiAgent) return null;
    const deptMap: Record<string, string> = { CEO: 'Executive', CTO: 'Engineering', CMO: 'Marketing', COO: 'Operations', ENGINEERING_MANAGER: 'Engineering', MARKETING_MANAGER: 'Marketing', OPERATIONS_MANAGER: 'Operations', SENIOR_ENGINEER: 'Engineering', FRONTEND_ENGINEER: 'Engineering', BACKEND_ENGINEER: 'Engineering', SMART_CONTRACT_AUDITOR: 'Engineering', QA_ENGINEER: 'Engineering', DEVOPS_ENGINEER: 'Engineering', SECURITY_AUDITOR: 'Engineering', JUNIOR_ENGINEER: 'Engineering', CONTENT_WRITER: 'Marketing', COMMUNITY_MANAGER: 'Marketing', MARKETING_SPECIALIST: 'Marketing', SOCIAL_MEDIA_MANAGER: 'Marketing', SEO_SPECIALIST: 'Marketing', DATA_ANALYST: 'Operations' };
    const colorMap: Record<string, string> = { Executive: '#7c3aed', Engineering: '#3b82f6', Marketing: '#f43f5e', Operations: '#10b981' };
    const dept = deptMap[apiAgent.role] || 'Engineering';
    return {
      id: apiAgent.id, name: apiAgent.name, slug: apiAgent.slug || apiAgent.id, role: apiAgent.role,
      status: 'ACTIVE' as AgentStatusType, teamName: dept, teamColor: colorMap[dept] || '#3b82f6', department: dept,
      description: 'OpenClaw Agent running ' + (apiAgent.model || ''), taskCount: (apiAgent.tasks || []).length,
      childCount: (apiAgent.subagents || []).length, lastActiveAt: new Date().toISOString(),
      tasksCompleted: 0, activeTasks: (apiAgent.tasks || []).length, uptime: '99.9%', avgResponseTime: '1.0s',
      modelConfigs: apiAgent.modelConfigs?.length ? apiAgent.modelConfigs.map((mc: any, i: number) => ({ id: 'mc-' + i, capability: mc.capability || 'REASONING', provider: mc.provider || 'ANTHROPIC', modelId: mc.modelId || apiAgent.model, temperature: 0.3, maxTokens: 8192 })) : [{ id: 'mc-0', capability: 'REASONING', provider: (apiAgent.model || '').split('/')[0]?.toUpperCase() || 'ANTHROPIC', modelId: (apiAgent.model || '').split('/')[1] || apiAgent.model, temperature: 0.3, maxTokens: 8192 }],
    } as AgentData;
  }, [apiAgent]);

  // Show loading skeleton while fetching
  if (agentLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-[var(--muted)]" />
          <div className="space-y-2">
            <div className="h-5 w-48 rounded bg-[var(--muted)]" />
            <div className="h-3 w-32 rounded bg-[var(--muted)]" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 rounded-xl bg-[var(--muted)]" />)}
        </div>
        <div className="h-64 rounded-xl bg-[var(--muted)]" />
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10">
          <AlertTriangle className="h-8 w-8 text-violet-400" />
        </div>
        <h2 className="mb-2 text-lg font-semibold text-[var(--foreground)]">Agent Not Found</h2>
        <p className="mb-6 text-sm text-[var(--muted-foreground)]">
          The agent with ID &quot;{agentId}&quot; could not be found.
        </p>
        <button
          onClick={() => router.push("/agents")}
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Registry
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* Back Button */}
      <motion.button
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => router.push("/agents")}
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Agent Registry
      </motion.button>

      {/* Header */}
      <AgentDetailHeader
        name={agent.name}
        role={agent.role}
        status={agent.status}
        teamName={agent.teamName}
        teamColor={agent.teamColor}
        lastActiveAt={agent.lastActiveAt}
        childCount={agent.childCount}
      />

      {/* Description */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mt-4 text-sm leading-relaxed text-[var(--muted-foreground)]"
      >
        {agent.description}
      </motion.p>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
        className="mt-6 flex items-center gap-1 overflow-x-auto border-b border-[var(--border)] pb-px"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "relative inline-flex items-center gap-2 whitespace-nowrap px-4 py-2.5 text-sm font-medium transition-colors",
                activeTab === tab.id
                  ? "text-violet-400"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-violet-600 to-rose-500"
                />
              )}
            </button>
          );
        })}
      </motion.div>

      {/* Tab Content */}
      <div className="mt-6">
        <AnimatePresence mode="wait">
          {activeTab === "overview" && <OverviewTab agent={agent} apiAgent={apiAgent} key="overview" />}
          {activeTab === "tasks" && <TasksTab agentId={agent.slug || agent.id} tasks={apiAgent?.tasks || []} key="tasks" />}
          {activeTab === "communications" && <CommunicationsTab agentId={agent.slug || agent.id} agentName={agent.name} key="comms" />}
          {activeTab === "sub-agents" && <SubAgentsTab agentId={agent.slug || agent.id} subagents={apiAgent?.subagents || []} childCount={agent.childCount} key="sub-agents" />}
          {activeTab === "logs" && <LogsTab agentId={agent.slug || agent.id} agentName={agent.name} key="logs" />}
          
              {/* --- Integrations Tab --------------------------------------- */}
              {activeTab === "integrations" && (
                <IntegrationsPanel agentId={agent.slug || agent.id} agentRole={agent.role} />
              )}
              {activeTab === "model-config" && <ModelConfigTab agent={agent} key="model-config" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Overview Tab ──────────────────────────────────────────────────────────────

function OverviewTab({ agent, apiAgent }: { agent: AgentData; apiAgent: unknown }) {
  const [liveStats, setLiveStats] = useState<{ logCount: number; commCount: number; toolCount: number; errorCount: number } | null>(null);

  useEffect(() => {
    fetch("/api/logs?agent=" + encodeURIComponent(agent.name) + "&limit=100")
      .then(r => r.json())
      .then(d => {
        const logs: Array<{ level: string; category: string }> = d.logs || [];
        setLiveStats({
          logCount: logs.length,
          commCount: logs.filter(l => l.category === "COMMS").length,
          toolCount: logs.filter(l => l.category === "TASK").length,
          errorCount: logs.filter(l => l.level === "ERROR").length,
        });
      }).catch(() => {});
  }, [agent.name]);

  const stats = [
    { label: "Tasks", value: (agent.activeTasks || 0).toString(), icon: Zap, color: "text-blue-400", bg: "bg-blue-500/10", change: "active", up: true },
    { label: "Sub-Agents", value: (agent.childCount || 0).toString(), icon: Users, color: "text-violet-400", bg: "bg-violet-500/10", change: "allowed", up: true },
    { label: "Log Entries", value: liveStats ? liveStats.logCount.toString() : "—", icon: FileText, color: "text-amber-400", bg: "bg-amber-500/10", change: "real-time", up: true },
    { label: "Errors", value: liveStats ? liveStats.errorCount.toString() : "—", icon: AlertTriangle, color: liveStats?.errorCount ? "text-red-400" : "text-emerald-400", bg: liveStats?.errorCount ? "bg-red-500/10" : "bg-emerald-500/10", change: liveStats?.errorCount ? "issues" : "healthy", up: !liveStats?.errorCount },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg", stat.bg)}>
                  <Icon className={cn("h-4.5 w-4.5", stat.color)} />
                </div>
                <span className={cn("text-[10px] font-semibold", stat.up ? "text-emerald-400" : "text-red-400")}>{stat.change}</span>
              </div>
              <div className="mt-3">
                <p className="text-2xl font-bold text-[var(--foreground)]">{stat.value}</p>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{stat.label}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Agent Info */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Model & Skills */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          <h4 className="mb-4 text-sm font-semibold text-[var(--foreground)]">Configuration</h4>
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Model</span>
              <span className="font-medium text-[var(--foreground)]">{agent.description.replace("OpenClaw Agent running ", "")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Department</span>
              <span className="font-medium text-[var(--foreground)]">{agent.department}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Role</span>
              <span className="font-medium text-[var(--foreground)]">{agent.role.replace(/_/g, " ")}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[var(--muted-foreground)]">Status</span>
              <AgentStatusBadge status={agent.status} />
            </div>
          </div>
        </div>

        {/* Live Activity Summary */}
        <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
          <h4 className="mb-4 text-sm font-semibold text-[var(--foreground)]">Live Activity</h4>
          {liveStats ? (
            <div className="space-y-3">
              {[
                { label: "Messages", value: liveStats.commCount, color: "bg-blue-400" },
                { label: "Tool Calls", value: liveStats.toolCount, color: "bg-violet-400" },
                { label: "Total Events", value: liveStats.logCount, color: "bg-emerald-400" },
                { label: "Errors", value: liveStats.errorCount, color: "bg-red-400" },
              ].map(item => (
                <div key={item.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-[var(--muted-foreground)]">{item.label}</span>
                    <span className="font-medium text-[var(--foreground)]">{item.value}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--muted)]">
                    <div className={cn("h-1.5 rounded-full transition-all", item.color)} style={{ width: liveStats.logCount > 0 ? (item.value / liveStats.logCount * 100) + "%" : "0%" }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
function TasksTab({ agentId, tasks }: { agentId: string; tasks: Array<{ id: string; title: string; status: string; priority: string; dueAt?: string; createdAt: string }> }) {
  const PRIORITY_COLORS: Record<string, string> = {
    CRITICAL: "text-red-400 bg-red-500/10", HIGH: "text-orange-400 bg-orange-500/10",
    MEDIUM: "text-amber-400 bg-amber-500/10", LOW: "text-emerald-400 bg-emerald-500/10",
  };
  const TASK_STATUS_COLORS: Record<string, string> = {
    TODO: "text-[var(--muted-foreground)] bg-[var(--muted)]", IN_PROGRESS: "text-blue-400 bg-blue-500/10",
    DONE: "text-emerald-400 bg-emerald-500/10", BLOCKED: "text-red-400 bg-red-500/10",
    IN_REVIEW: "text-violet-400 bg-violet-500/10",
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Assigned Tasks</h3>
          <button className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-3 py-1.5 text-xs font-medium text-white shadow-sm">
            <Plus className="h-3 w-3" /> Assign Task
          </button>
        </div>
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <ClipboardList className="mb-3 h-8 w-8 text-[var(--muted-foreground)]" />
            <p className="text-sm font-medium text-[var(--foreground)]">No tasks assigned</p>
            <p className="text-xs text-[var(--muted-foreground)]">Tasks will appear here when assigned</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="border-b border-[var(--border)] bg-[var(--muted)]/30">
              <th className="px-6 py-3 text-left text-xs font-medium text-[var(--muted-foreground)]">Task</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--muted-foreground)]">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-[var(--muted-foreground)]">Priority</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-[var(--muted-foreground)]">Created</th>
            </tr></thead>
            <tbody className="divide-y divide-[var(--border)]">
              {tasks.map((task, idx) => (
                <motion.tr key={task.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.04 }} className="hover:bg-[var(--muted)]/20">
                  <td className="px-6 py-3 text-sm font-medium text-[var(--foreground)]">{task.title}</td>
                  <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", TASK_STATUS_COLORS[task.status] || TASK_STATUS_COLORS.TODO)}>{task.status}</span></td>
                  <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-[10px] font-semibold", PRIORITY_COLORS[task.priority] || "text-gray-400 bg-gray-500/10")}>{task.priority}</span></td>
                  <td className="px-4 py-3 text-right text-xs text-[var(--muted-foreground)]">{formatRelativeTime(task.createdAt)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </motion.div>
  );
}

// ─── Communications Tab ──────────────────────────────────────────────────────

function CommunicationsTab({ agentId, agentName }: { agentId: string; agentName: string }) {
  const [logs, setLogs] = useState<Array<{ id: string; timestamp: string; level: string; message: string; category: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [sseConnected, setSseConnected] = useState(false);

  useEffect(() => {
    fetch("/api/logs?agent=" + encodeURIComponent(agentName) + "&limit=30")
      .then(r => r.json()).then(d => { setLogs(d.logs?.filter((l: { category: string }) => l.category === "COMMS") || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [agentName]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("connected", () => setSseConnected(true));
    es.addEventListener("logs", (e) => {
      const { logs: newLogs } = JSON.parse(e.data);
      const relevant = newLogs.filter((l: { agentName: string; category: string }) => l.agentName === agentName && l.category === "COMMS");
      if (relevant.length > 0) setLogs(prev => [...relevant, ...prev].slice(0, 50));
    });
    es.onerror = () => setSseConnected(false);
    return () => es.close();
  }, [agentName]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Communications</h3>
            <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Messages sent and received by {agentName}</p>
          </div>
          <div className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium", sseConnected ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--muted)] text-[var(--muted-foreground)]")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", sseConnected ? "bg-emerald-400 animate-pulse" : "bg-gray-400")} />
            {sseConnected ? "Live" : "Loading..."}
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <MessageSquare className="mb-3 h-8 w-8 text-[var(--muted-foreground)]" />
            <p className="text-sm font-medium text-[var(--foreground)]">No communications yet</p>
            <p className="text-xs text-[var(--muted-foreground)]">Messages will appear when this agent is active</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)] max-h-[60vh] overflow-y-auto">
            {logs.map((log, idx) => (
              <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.03 }} className="flex items-start gap-3 px-6 py-4">
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-500/10">
                  <MessageSquare className="h-3.5 w-3.5 text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-[var(--foreground)] break-words">{log.message.replace(/^\[in\] |\[res\] |\[api\] /g, "")}</p>
                  <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{new Date(log.timestamp).toLocaleString()}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

// ─── Sub-Agents Tab ──────────────────────────────────────────────────────────

function SubAgentsTab({ agentId, subagents, childCount }: { agentId: string; subagents: Array<{ id: string; name: string; model: string }>; childCount: number }) {
  if (subagents.length === 0 && childCount === 0) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}
        className="flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] p-12 text-center shadow-sm">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10">
          <Server className="h-7 w-7 text-violet-400" />
        </div>
        <h3 className="mb-1 text-lg font-semibold text-[var(--foreground)]">No Sub-Agents</h3>
        <p className="text-sm text-[var(--muted-foreground)]">This agent operates independently</p>
      </motion.div>
    );
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {subagents.map((sa, idx) => (
          <motion.div key={sa.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.05 }}
            onClick={() => window.location.href = "/agents/" + sa.id}
            className="cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm hover:border-violet-500/30 hover:bg-violet-500/5 transition-colors">
            <div className="flex items-center gap-3 mb-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-xs font-bold text-white">
                {sa.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">{sa.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{sa.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
              <Cpu className="h-3 w-3" />{sa.model.split("/").pop() || sa.model}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

// ─── Logs Tab ────────────────────────────────────────────────────────────────

function LogsTab({ agentId, agentName }: { agentId: string; agentName: string }) {
  const [logs, setLogs] = useState<Array<{ id: string; timestamp: string; level: string; message: string; category: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [sseConnected, setSseConnected] = useState(false);
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    fetch("/api/logs?agent=" + encodeURIComponent(agentName) + "&limit=50")
      .then(r => r.json()).then(d => { setLogs(d.logs || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [agentName]);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("connected", () => setSseConnected(true));
    es.addEventListener("logs", (e) => {
      const { logs: newLogs } = JSON.parse(e.data);
      const relevant = newLogs.filter((l: { agentName: string }) => l.agentName === agentName);
      if (relevant.length > 0) { setNewCount(n => n + relevant.length); setLogs(prev => [...relevant, ...prev].slice(0, 200)); }
    });
    es.onerror = () => setSseConnected(false);
    return () => es.close();
  }, [agentName]);

  const logColors: Record<string, string> = {
    INFO: "text-blue-400 bg-blue-500/10", WARN: "text-amber-400 bg-amber-500/10",
    ERROR: "text-red-400 bg-red-500/10", DEBUG: "text-gray-400 bg-gray-500/10",
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
      <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Activity Logs</h3>
            {newCount > 0 && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">+{newCount} new</span>}
          </div>
          <div className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium", sseConnected ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--muted)] text-[var(--muted-foreground)]")}>
            <span className={cn("h-1.5 w-1.5 rounded-full", sseConnected ? "bg-emerald-400 animate-pulse" : "bg-gray-400")} />
            {sseConnected ? "Live" : "Connecting..."}
          </div>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
        ) : logs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="mb-3 h-8 w-8 text-[var(--muted-foreground)]" />
            <p className="text-sm font-medium text-[var(--foreground)]">No logs yet</p>
            <p className="text-xs text-[var(--muted-foreground)]">Activity will appear here when agent runs</p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]/50 max-h-[60vh] overflow-y-auto">
            {logs.map((log, idx) => (
              <motion.div key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(idx * 0.02, 0.3) }} className="flex items-start gap-3 px-6 py-3">
                <span className={cn("shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold", logColors[log.level] || logColors.INFO)}>{log.level}</span>
                <span className="shrink-0 rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] text-[var(--muted-foreground)]">{log.category}</span>
                <span className="flex-1 min-w-0 text-xs text-[var(--foreground)] break-words">{log.message.replace(/^\[in\] |\[res\] |\[api\] |\[tool\] |\[done\] |\[run\] |\[spawn\] |\[err\] /g, "")}</span>
                <span className="shrink-0 text-[10px] text-[var(--muted-foreground)]">{new Date(log.timestamp).toLocaleTimeString()}</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
function ModelConfigTab({ agent }: { agent: AgentData }) {
  // Find the full model info for each config
  const enrichedConfigs = agent.modelConfigs.map((config) => {
    const fullModel = AVAILABLE_MODELS.find((m) => m.modelId === config.modelId);
    return { ...config, model: fullModel };
  });

  // Get unique providers used
  const usedProviders = [...new Set(agent.modelConfigs.map((c) => c.provider))];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Model Mix Overview */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Model Mix</h3>
        </div>
        <p className="mb-4 text-xs text-[var(--muted-foreground)]">
          This agent uses a multi-model configuration, routing different capabilities to the most suitable AI model.
        </p>
        <div className="flex flex-wrap gap-3">
          {usedProviders.map((provider) => {
            const pConfig = providerColors[provider] || { label: provider, color: "text-gray-400", bg: "bg-gray-500/10" };
            const modelsForProvider = enrichedConfigs.filter((c) => c.provider === provider);
            return (
              <motion.div
                key={provider}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn("rounded-lg border border-[var(--border)] p-4", pConfig.bg)}
              >
                <p className={cn("text-sm font-semibold", pConfig.color)}>{pConfig.label}</p>
                <div className="mt-2 space-y-1">
                  {modelsForProvider.map((mc) => (
                    <div key={mc.id} className="flex items-center gap-2">
                      <span className="rounded bg-[var(--background)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--foreground)]">
                        {mc.model?.name || mc.modelId}
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {mc.capability}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Detailed Config Table */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-violet-400" />
            <h3 className="text-sm font-semibold text-[var(--foreground)]">Configuration Details</h3>
          </div>
          <button className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]">
            <Plus className="h-3 w-3" />
            Add Model
          </button>
        </div>

        <div className="overflow-hidden rounded-lg border border-[var(--border)]">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border)] bg-[var(--muted)]/30">
                <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">Capability</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">Provider</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">Model</th>
                <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)] md:table-cell">Context</th>
                <th className="hidden px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)] lg:table-cell">Cost ($/MT)</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">Temp</th>
                <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">Max Tokens</th>
                <th className="px-4 py-2.5 text-right text-xs font-medium text-[var(--muted-foreground)]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {enrichedConfigs.map((config, idx) => {
                const Icon = capabilityIcons[config.capability] || Brain;
                const capColors = capabilityColors[config.capability] || "text-gray-400 bg-gray-500/10";
                const pConfig = providerColors[config.provider] || { label: config.provider, color: "text-gray-400", bg: "bg-gray-500/10" };

                return (
                  <motion.tr
                    key={config.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.05 }}
                    className="border-b border-[var(--border)] last:border-0 transition-colors hover:bg-[var(--muted)]/20"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className={cn("rounded-md p-1.5", capColors)}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <span className="text-xs font-medium text-[var(--foreground)]">{config.capability}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-xs font-medium", pConfig.color)}>{pConfig.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-md bg-[var(--muted)]/50 px-2 py-0.5 font-mono text-xs text-[var(--foreground)]">
                        {config.model?.name || config.modelId}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {config.model ? `${(config.model.contextWindow / 1000).toFixed(0)}K` : "N/A"}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      {config.model ? (
                        <span className="text-xs text-[var(--muted-foreground)]">
                          ${config.model.costPerMToken.input} / ${config.model.costPerMToken.output}
                        </span>
                      ) : (
                        <span className="text-xs text-[var(--muted-foreground)]">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[var(--muted-foreground)]">{config.temperature}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-xs text-[var(--muted-foreground)]">{config.maxTokens.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button className="rounded-md p-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Model Capabilities Reference */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-sm font-semibold text-[var(--foreground)]">
          <Brain className="h-4 w-4 text-violet-400" />
          Available Models Reference
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {AVAILABLE_MODELS.filter((m) => m.isAvailable).map((model, idx) => {
            const pConfig = providerColors[model.provider] || { label: model.provider, color: "text-gray-400", bg: "bg-gray-500/10" };
            return (
              <motion.div
                key={model.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.1 + idx * 0.03 }}
                className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--foreground)]">{model.name}</span>
                  <span className={cn("text-[10px] font-medium", pConfig.color)}>{pConfig.label}</span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {model.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className={cn(
                        "rounded px-1 py-0.5 text-[10px] font-medium",
                        capabilityColors[cap] || "text-gray-400 bg-gray-500/10"
                      )}
                    >
                      {cap}
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--muted-foreground)]">
                  <span>{(model.contextWindow / 1000).toFixed(0)}K ctx</span>
                  <span>${model.costPerMToken.input} / ${model.costPerMToken.output} /MT</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
