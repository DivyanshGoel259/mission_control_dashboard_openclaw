"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Cpu, Plus, X, Loader2, Bot, ChevronDown, Check, Trash2,
  Wifi, WifiOff, Key, Globe, Sparkles, AlertCircle, RefreshCw,
  Brain, Code2, PenTool, BarChart3, MessageCircle, Settings2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

/* ── Types ──────────────────────────────────────────────────── */
interface ModelInfo { id: string; name: string; contextWindow?: number; cost?: { input: number; output: number } }
interface Provider { provider: string; online: boolean; baseUrl: string; api: string; hasApiKey: boolean; models: ModelInfo[] }
interface AgentModel { agentId: string; name: string; model: string; modelConfigs?: Array<{ role: string; label: string; modelId: string; provider: string }> }
interface MultiModelConfig { role: string; label: string; modelId: string; provider: string }

const MODEL_ROLES = [
  { role: "primary",   label: "Primary",   icon: Brain,       desc: "Main reasoning and chat" },
  { role: "coding",    label: "Coding",    icon: Code2,       desc: "Code generation and review" },
  { role: "writing",   label: "Writing",   icon: PenTool,     desc: "Long-form writing tasks" },
  { role: "analysis",  label: "Analysis",  icon: BarChart3,   desc: "Data and report analysis" },
  { role: "fast",      label: "Fast",      icon: MessageCircle, desc: "Quick responses, low latency" },
];

/* ── Data fetching ──────────────────────────────────────────── */
function useModels() {
  return useQuery({
    queryKey: ["models"],
    queryFn: () => fetch("/api/models").then(r => r.json()),
    refetchInterval: 15000, // Live check every 15s
  });
}
function useModelMutation(action: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      fetch("/api/models", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...body }) }).then(r => r.json()),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["models"] }),
  });
}

/* ── Add Provider Modal ─────────────────────────────────────── */
function AddProviderModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const add = useModelMutation("add-provider");
  const addModel = useModelMutation("add-model");
  const [form, setForm] = useState({ provider: "", baseUrl: "", apiKey: "", api: "openai", modelId: "", modelName: "", contextWindow: "128000" });
  const [step, setStep] = useState<"provider" | "model">("provider");

  const handleProviderNext = async (e: React.FormEvent) => {
    e.preventDefault();
    await add.mutateAsync({ provider: form.provider, baseUrl: form.baseUrl, apiKey: form.apiKey, api: form.api });
    if (form.modelId) setStep("model"); else onClose();
  };
  const handleAddModel = async (e: React.FormEvent) => {
    e.preventDefault();
    await addModel.mutateAsync({
      provider: form.provider, apiKey: form.apiKey, baseUrl: form.baseUrl,
      model: { id: form.modelId, name: form.modelName || form.modelId, contextWindow: parseInt(form.contextWindow) || 128000 },
    });
    setForm({ provider: "", baseUrl: "", apiKey: "", api: "openai", modelId: "", modelName: "", contextWindow: "128000" });
    setStep("provider"); onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-lg rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)]">{step === "provider" ? "Add Provider" : "Add Model"}</h2>
            <p className="text-xs text-[var(--muted-foreground)]">Saved directly to OpenClaw config (~/.openclaw/openclaw.json)</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><X className="h-4 w-4" /></button>
        </div>

        {step === "provider" ? (
          <form onSubmit={handleProviderNext} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Provider Name *</label>
                <input required value={form.provider} onChange={e => setForm(p => ({ ...p, provider: e.target.value }))}
                  placeholder="e.g. openrouter, openai, google" className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">API Type</label>
                <select value={form.api} onChange={e => setForm(p => ({ ...p, api: e.target.value }))}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)]">
                  <option value="openai">OpenAI-compatible</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="ollama">Ollama (local)</option>
                  <option value="google">Google AI</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Base URL</label>
              <input value={form.baseUrl} onChange={e => setForm(p => ({ ...p, baseUrl: e.target.value }))}
                placeholder="e.g. https://openrouter.ai/api/v1 or http://127.0.0.1:11434"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">API Key</label>
              <input type="password" value={form.apiKey} onChange={e => setForm(p => ({ ...p, apiKey: e.target.value }))}
                placeholder="sk-or-v1-... or leave blank for local Ollama"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none" />
              <p className="mt-1 text-[10px] text-violet-400">Stored in OpenClaw config — used by all agents automatically</p>
            </div>
            <div className="border-t border-[var(--border)] pt-3">
              <p className="mb-2 text-xs font-medium text-[var(--muted-foreground)]">Add first model (optional)</p>
              <div className="grid grid-cols-2 gap-2">
                <input value={form.modelId} onChange={e => setForm(p => ({ ...p, modelId: e.target.value }))} placeholder="Model ID e.g. gpt-4o"
                  className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none" />
                <input value={form.modelName} onChange={e => setForm(p => ({ ...p, modelName: e.target.value }))} placeholder="Display name"
                  className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--muted)]">Cancel</button>
              <button type="submit" disabled={add.isPending} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
                {add.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Save to OpenClaw
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleAddModel} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Model ID *</label>
                <input required value={form.modelId} onChange={e => setForm(p => ({ ...p, modelId: e.target.value }))} placeholder="e.g. gpt-4o"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--muted-foreground)]">Display Name</label>
                <input value={form.modelName} onChange={e => setForm(p => ({ ...p, modelName: e.target.value }))} placeholder="e.g. GPT-4o"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm text-[var(--foreground)] focus:outline-none" />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--muted)]">Cancel</button>
              <button type="submit" disabled={addModel.isPending} className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
                {addModel.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Add Model
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}

/* ── Multi-Model Modal ──────────────────────────────────────── */
function MultiModelModal({ agent, allModels, open, onClose }: { agent: AgentModel; allModels: { id: string; name: string; provider: string }[]; open: boolean; onClose: () => void }) {
  const save = useModelMutation("update-agent-multi-model");
  const [configs, setConfigs] = useState<MultiModelConfig[]>([
    { role: "primary", label: "Primary", modelId: agent.model.split("/").pop() || "", provider: agent.model.split("/")[0] || "" }
  ]);

  const addRole = (role: string, label: string) => {
    if (!configs.find(c => c.role === role)) setConfigs(p => [...p, { role, label, modelId: "", provider: "" }]);
  };
  const updateConfig = (role: string, field: "modelId" | "provider", value: string) =>
    setConfigs(p => p.map(c => c.role === role ? { ...c, [field]: value } : c));
  const removeConfig = (role: string) => setConfigs(p => p.filter(c => c.role !== role));

  const handleSave = async () => {
    await save.mutateAsync({ agentId: agent.agentId, modelConfigs: configs });
    onClose();
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="relative w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--foreground)]">Multi-Model Config</h2>
            <p className="text-xs text-[var(--muted-foreground)]">{agent.name} — assign different models for different tasks</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-[var(--muted)] text-[var(--muted-foreground)]"><X className="h-4 w-4" /></button>
        </div>

        {/* Configured roles */}
        <div className="mb-4 space-y-3">
          {configs.map(cfg => {
            const roleInfo = MODEL_ROLES.find(r => r.role === cfg.role);
            const Icon = roleInfo?.icon || Brain;
            return (
              <div key={cfg.role} className="rounded-xl border border-[var(--border)] bg-[var(--background)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/10"><Icon className="h-3.5 w-3.5 text-violet-400" /></div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--foreground)]">{roleInfo?.label || cfg.label}</p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{roleInfo?.desc}</p>
                    </div>
                  </div>
                  {cfg.role !== "primary" && (
                    <button onClick={() => removeConfig(cfg.role)} className="text-[var(--muted-foreground)] hover:text-red-400"><Trash2 className="h-3.5 w-3.5" /></button>
                  )}
                </div>
                <select value={`${cfg.provider}/${cfg.modelId}`} onChange={e => { const [p, ...m] = e.target.value.split("/"); updateConfig(cfg.role, "provider", p); updateConfig(cfg.role, "modelId", m.join("/")); }}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--foreground)] focus:border-violet-500/50 focus:outline-none">
                  <option value="/">— Select model —</option>
                  {allModels.map(m => <option key={`${m.provider}/${m.id}`} value={`${m.provider}/${m.id}`}>{m.provider}/{m.id}</option>)}
                </select>
              </div>
            );
          })}
        </div>

        {/* Add role buttons */}
        <div className="mb-5">
          <p className="mb-2 text-xs font-medium text-[var(--muted-foreground)]">Add task-specific model:</p>
          <div className="flex flex-wrap gap-2">
            {MODEL_ROLES.filter(r => !configs.find(c => c.role === r.role)).map(r => {
              const Icon = r.icon;
              return (
                <button key={r.role} onClick={() => addRole(r.role, r.label)}
                  className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
                  <Icon className="h-3 w-3" /> {r.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-4">
          <button onClick={onClose} className="rounded-lg border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--muted)]">Cancel</button>
          <button onClick={handleSave} disabled={save.isPending}
            className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50">
            {save.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Save to OpenClaw
          </button>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Change Single Model Dropdown ───────────────────────────── */
function ChangeModelDropdown({ agentId, currentModel, allModels }: { agentId: string; currentModel: string; allModels: { id: string; name: string; provider: string }[] }) {
  const [open, setOpen] = useState(false);
  const update = useModelMutation("update-agent-model");
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-2.5 py-1.5 text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
        <ChevronDown className="h-3 w-3" /> Change
      </button>
      {open && (<>
        <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
          className="absolute right-0 top-full z-50 mt-1 w-72 rounded-lg border border-[var(--border)] bg-[var(--popover)] p-1 shadow-xl max-h-64 overflow-y-auto">
          {allModels.length === 0 && <p className="px-3 py-2 text-xs text-[var(--muted-foreground)]">No models available</p>}
          {allModels.map(m => (
            <button key={`${m.provider}/${m.id}`}
              onClick={async () => { await update.mutateAsync({ agentId, model: `${m.provider}/${m.id}` }); setOpen(false); }}
              className={cn("flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-xs transition-colors hover:bg-[var(--muted)]",
                currentModel.includes(m.id) ? "text-violet-400 bg-violet-500/10" : "text-[var(--foreground)]")}>
              <div className="flex flex-col items-start min-w-0">
                <span className="font-medium truncate">{m.name}</span>
                <span className="text-[var(--muted-foreground)]">{m.provider}</span>
              </div>
              {currentModel.includes(m.id) && <Check className="h-3 w-3 text-violet-400 shrink-0" />}
            </button>
          ))}
        </motion.div>
      </>)}
    </div>
  );
}

/* ── Page ───────────────────────────────────────────────────── */
export default function ModelsPage() {
  const [showAdd, setShowAdd] = useState(false);
  const [multiModelAgent, setMultiModelAgent] = useState<AgentModel | null>(null);
  const [activeProvider, setActiveProvider] = useState("ALL");
  const removeProvider = useModelMutation("remove-provider");
  const { data, isLoading, refetch, isFetching } = useModels();

  const providers: Provider[] = data?.providers || [];
  const agentModels: AgentModel[] = data?.agentModels || [];

  const allModels = useMemo(() => providers.flatMap(p => p.models.map(m => ({ ...m, provider: p.provider }))), [providers]);
  const providerTabs = ["ALL", ...providers.map(p => p.provider.toUpperCase())];

  const filteredModels = useMemo(() => activeProvider === "ALL" ? allModels : allModels.filter(m => m.provider.toUpperCase() === activeProvider), [allModels, activeProvider]);

  const agentUsageByModel = useMemo(() => {
    const map: Record<string, string[]> = {};
    agentModels.forEach(({ name, model }) => { const k = model.split("/").pop() || model; if (!map[k]) map[k] = []; map[k].push(name); });
    return map;
  }, [agentModels]);

  if (isLoading) return <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-violet-400" /></div>;

  return (
    <div>
      <AddProviderModal open={showAdd} onClose={() => setShowAdd(false)} />
      {multiModelAgent && (
        <MultiModelModal agent={multiModelAgent} allModels={allModels} open={!!multiModelAgent} onClose={() => setMultiModelAgent(null)} />
      )}

      <PageHeader title="Model Registry" description="Live from OpenClaw config — what you see here IS what your agents use"
        actions={
          <div className="flex items-center gap-2">
            <button onClick={() => refetch()} className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)]">
              <RefreshCw className={cn("h-4 w-4", isFetching && "animate-spin")} /> Refresh
            </button>
            <button onClick={() => setShowAdd(true)} className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90">
              <Plus className="h-4 w-4" /> Add Provider / Model
            </button>
          </div>
        }
      />

      {/* Provider health summary */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap gap-3">
        {providers.map(p => (
          <div key={p.provider} className={cn("flex items-center gap-2 rounded-lg border px-3 py-2 text-xs", p.online ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5")}>
            {p.online ? <Wifi className="h-3.5 w-3.5 text-emerald-400" /> : <WifiOff className="h-3.5 w-3.5 text-red-400" />}
            <span className={cn("font-medium capitalize", p.online ? "text-[var(--foreground)]" : "text-red-400")}>{p.provider}</span>
            <span className="text-[var(--muted-foreground)]">{p.models.length} models</span>
            {!p.online && (
              <button onClick={() => removeProvider.mutate({ provider: p.provider })}
                className="ml-1 flex items-center gap-1 rounded-md border border-red-500/30 px-1.5 py-0.5 text-[10px] text-red-400 hover:bg-red-500/10">
                <Trash2 className="h-2.5 w-2.5" /> Remove
              </button>
            )}
            {p.online && !p.hasApiKey && p.api !== "ollama" && (
              <span className="flex items-center gap-1 text-amber-400"><AlertCircle className="h-3 w-3" /> No API key</span>
            )}
          </div>
        ))}
      </motion.div>

      {/* Provider Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto pb-1">
        {providerTabs.map(tab => {
          const providerData = providers.find(p => p.provider.toUpperCase() === tab);
          const count = tab === "ALL" ? allModels.length : providerData?.models.length ?? 0;
          return (
            <button key={tab} onClick={() => setActiveProvider(tab)}
              className={cn("inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all",
                activeProvider === tab ? "border-violet-500/50 bg-violet-500/10 text-[var(--foreground)]" : "border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:bg-[var(--background)]")}>
              {tab}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-bold", activeProvider === tab ? "bg-violet-500/20 text-violet-300" : "bg-[var(--background)] text-[var(--muted-foreground)]")}>{count}</span>
              {providerData && (
                <span className={cn("h-1.5 w-1.5 rounded-full", providerData.online ? "bg-emerald-400" : "bg-red-400")} />
              )}
            </button>
          );
        })}
      </div>

      {/* Model Cards */}
      {filteredModels.length > 0 ? (
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((model, i) => {
            const usingAgents = agentUsageByModel[model.id] || [];
            const providerData = providers.find(p => p.provider === model.provider);
            return (
              <motion.div key={`${model.provider}/${model.id}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className={cn("rounded-xl border bg-[var(--card)] p-5 shadow-sm hover:shadow-md transition-shadow", providerData?.online ? "border-[var(--border)]" : "border-red-500/20 opacity-60")}>
                <div className="mb-3 flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-[var(--foreground)]">{model.name}</h3>
                      {!providerData?.online && <span className="rounded-full bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-400">offline</span>}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)]">{model.provider} · {model.id}</p>
                  </div>
                  <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-medium text-violet-400 border border-violet-500/20">
                    {usingAgents.length} agent{usingAgents.length !== 1 ? "s" : ""}
                  </span>
                </div>
                {model.contextWindow && (
                  <div className="mb-3 flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                    <Cpu className="h-3.5 w-3.5" />
                    <span>{(model.contextWindow / 1000).toFixed(0)}K context</span>
                  </div>
                )}
                {usingAgents.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {usingAgents.slice(0, 3).map(name => (
                      <span key={name} className="rounded-full bg-[var(--background)] border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted-foreground)]">{name}</span>
                    ))}
                    {usingAgents.length > 3 && <span className="rounded-full bg-[var(--background)] border border-[var(--border)] px-2 py-0.5 text-[10px] text-[var(--muted-foreground)]">+{usingAgents.length - 3}</span>}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="mb-8 flex flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] py-16">
          <Cpu className="mb-3 h-10 w-10 text-[var(--muted-foreground)]" />
          <p className="text-sm text-[var(--muted-foreground)]">No models found for this provider.</p>
        </div>
      )}

      {/* Agent Model Assignments */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Bot className="h-5 w-5 text-violet-400" />
          <h3 className="text-lg font-bold text-[var(--foreground)]">Agent Model Assignments</h3>
          <span className="ml-2 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-medium text-violet-400">
            Live — changes write to OpenClaw config instantly
          </span>
        </div>
        <div className="space-y-2">
          {agentModels.map(({ agentId, name, model, modelConfigs }) => (
            <div key={agentId} className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10 text-xs font-bold text-violet-400">
                    {name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">{name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{agentId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ChangeModelDropdown agentId={agentId} currentModel={model} allModels={allModels} />
                  <button onClick={() => setMultiModelAgent({ agentId, name, model, modelConfigs })}
                    title="Configure multiple models"
                    className={cn("flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors",
                      modelConfigs && modelConfigs.length > 1
                        ? "border-violet-500/50 bg-violet-500/10 text-violet-400"
                        : "border-violet-500/30 bg-violet-500/5 text-violet-400 hover:bg-violet-500/10")}>
                    <Settings2 className="h-3 w-3" />
                    {modelConfigs && modelConfigs.length > 1 ? `${modelConfigs.length} models` : "Multi"}
                  </button>
                </div>
              </div>
              {/* Show all configured model roles */}
              {modelConfigs && modelConfigs.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {modelConfigs.map((cfg: { role: string; label: string; modelId: string; provider: string }) => {
                    const roleInfo = MODEL_ROLES.find(r => r.role === cfg.role);
                    const Icon = roleInfo?.icon || Brain;
                    return (
                      <span key={cfg.role} className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] px-2.5 py-1 text-[10px] font-medium text-[var(--foreground)]">
                        <Icon className="h-2.5 w-2.5 text-violet-400" />
                        <span className="text-[var(--muted-foreground)]">{cfg.label}:</span>
                        <span className="font-mono">{cfg.modelId}</span>
                      </span>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-2">
                  <span className="rounded-lg border border-[var(--border)] bg-[var(--muted)]/50 px-2.5 py-1 text-xs font-mono text-[var(--muted-foreground)]">{model}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}