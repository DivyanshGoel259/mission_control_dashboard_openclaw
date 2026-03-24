"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Rocket, Shield, Activity, Radio, Workflow, TrendingUp,
  OctagonX, FileText, Send, ChevronDown, CheckCircle2,
  Clock, XCircle, Cpu, HardDrive, ListTodo, Layers,
  Terminal, Wifi, WifiOff, RotateCw, Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { cn } from "@/lib/utils";

interface TerminalEntry {
  id: string;
  type: "command" | "response" | "system";
  text: string;
  timestamp: string;
  success?: boolean;
}
interface AgentTarget { id: string; name: string; model: string; }
interface CommandRecord { id: string; input: string; status: string; createdAt: string; }

const quickCommands = [
  { label: "Status All", icon: Activity, command: "status:all" },
  { label: "List Agents", icon: Rocket, command: "agents:list" },
  { label: "Logs Tail", icon: FileText, command: "logs:tail --lines=5" },
  { label: "Log Stats", icon: Shield, command: "logs:stats" },
  { label: "Ping Agent", icon: Workflow, command: "ping" },
  { label: "Broadcast", icon: Radio, command: 'broadcast --message="Hello agents"' },
  { label: "Task List", icon: TrendingUp, command: "task:list" },
  { label: "Help", icon: OctagonX, command: "help" },
] as const;

function TypingResponse({ text, onComplete }: { text: string; onComplete?: () => void }) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    let i = 0;
    const speed = text.length > 200 ? 3 : 8;
    const iv = setInterval(() => {
      i += speed === 3 ? 3 : 1;
      setDisplayed(text.slice(0, i));
      if (i >= text.length) { clearInterval(iv); setDone(true); onComplete?.(); }
    }, speed);
    return () => clearInterval(iv);
  }, [text, onComplete]);
  return (
    <span>
      {displayed}
      {!done && (
        <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.6 }}
          className="inline-block w-1.5 h-3.5 bg-violet-400 ml-0.5 align-middle" />
      )}
    </span>
  );
}

export default function CommandCenterPage() {
  const initTs = new Date().toLocaleTimeString("en-US", { hour12: false });
  const [history, setHistory] = useState<TerminalEntry[]>([
    { id: "boot", type: "system", text: 'Vanna Mission Control v1.0 — Terminal Ready\nConnecting to agent fleet...\nType "help" for available commands.', timestamp: initTs }
  ]);
  const [input, setInput] = useState("");
  const [agents, setAgents] = useState<AgentTarget[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<AgentTarget>({ id: "all", name: "All Agents", model: "" });
  const [agentDropdownOpen, setAgentDropdownOpen] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [recentCommands, setRecentCommands] = useState<CommandRecord[]>([]);
  const [loadingAgents, setLoadingAgents] = useState(true);
  const [sseStatus, setSseStatus] = useState<"connecting" | "live" | "off">("connecting");
  const [liveStats, setLiveStats] = useState({ activeAgents: 0, totalAgents: 0, totalLogs: 0 });
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const now = () => new Date().toLocaleTimeString("en-US", { hour12: false });

  useEffect(() => {
    fetch("/api/commands").then(r => r.json()).then(d => {
      setAgents(d.targets || []);
      setRecentCommands(d.history || []);
      setLoadingAgents(false);
      const ts = now();
      setHistory(prev => [...prev, { id: "connected", type: "system", text: `[${ts}] Fleet connected — ${(d.targets||[]).length - 1} agents ready.`, timestamp: ts }]);
    }).catch(() => setLoadingAgents(false));
    fetch("/api/analytics").then(r => r.json()).then(d => {
      setLiveStats({ activeAgents: d.activeAgents || 0, totalAgents: d.totalAgents || 0, totalLogs: d.totalLogs || 0 });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const es = new EventSource("/api/events");
    es.addEventListener("connected", () => setSseStatus("live"));
    es.addEventListener("logs", (e) => {
      const { logs } = JSON.parse(e.data);
      if (!logs?.length) return;
      const l = logs[0];
      const ts = new Date(l.timestamp).toLocaleTimeString("en-US", { hour12: false });
      const clean = l.message.replace(/^\[in\] |\[res\] |\[api\] |\[tool\] |\[done\] |\[run\] |\[spawn\] |\[err\] /g, "");
      setHistory(prev => [...prev, { id: "live-" + Date.now(), type: "system", text: `[LIVE] ${l.agentName} → ${clean.slice(0, 100)}`, timestamp: ts }].slice(-200));
    });
    es.onerror = () => setSseStatus("off");
    return () => es.close();
  }, []);

  useEffect(() => { terminalEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [history]);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleSubmit = useCallback(async (commandText?: string) => {
    const cmd = (commandText ?? input).trim();
    if (!cmd || isTyping) return;
    setCmdHistory(prev => [cmd, ...prev.slice(0, 49)]);
    setHistoryIdx(-1);
    const ts = now();
    setHistory(prev => [...prev, { id: `cmd-${Date.now()}`, type: "command", text: cmd, timestamp: ts }]);
    setInput("");
    if (cmd.toLowerCase() === "clear") {
      setHistory([{ id: "cleared", type: "system", text: "Terminal cleared.", timestamp: now() }]);
      return;
    }
    setIsTyping(true);
    try {
      const res = await fetch("/api/commands", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ command: cmd, agentId: selectedAgent.id }) });
      const data = await res.json();
      setHistory(prev => [...prev, { id: `res-${Date.now()}`, type: "response", text: data.output || data.error || "No response", timestamp: now(), success: data.success }]);
      setRecentCommands(prev => [{ id: Date.now().toString(), input: cmd.length > 40 ? cmd.slice(0, 40) + "..." : cmd, status: data.success ? "COMPLETED" : "FAILED", createdAt: new Date().toISOString() }, ...prev.slice(0, 9)]);
    } catch {
      setHistory(prev => [...prev, { id: `err-${Date.now()}`, type: "response", text: "Connection error. Is the server running?", timestamp: now(), success: false }]);
    } finally {
      setIsTyping(false);
      inputRef.current?.focus();
    }
  }, [input, isTyping, selectedAgent.id]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") { handleSubmit(); return; }
    if (e.key === "ArrowUp") { e.preventDefault(); const ni = Math.min(historyIdx + 1, cmdHistory.length - 1); setHistoryIdx(ni); setInput(cmdHistory[ni] || ""); }
    if (e.key === "ArrowDown") { e.preventDefault(); const ni = Math.max(historyIdx - 1, -1); setHistoryIdx(ni); setInput(ni === -1 ? "" : cmdHistory[ni]); }
  };

  const statusIcon = (status: string) => {
    if (status === "COMPLETED") return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />;
    if (status === "FAILED") return <XCircle className="h-3.5 w-3.5 text-red-400 shrink-0" />;
    return <Clock className="h-3.5 w-3.5 text-amber-400 shrink-0" />;
  };

  return (
    <div className="flex flex-col lg:h-[calc(100vh-7rem)]">
      <PageHeader title="Command Center" description="Issue real-time commands to your agent fleet"
        actions={
          <div className="flex items-center gap-2">
            <div className={cn("flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium", sseStatus === "live" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400")}>
              {sseStatus === "live" ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {sseStatus === "live" ? "Live Feed" : "Connecting..."}
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1.5 text-xs font-medium text-blue-400">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
              {liveStats.totalAgents} Online
            </div>
          </div>
        }
      />
      <div className="flex flex-1 flex-col gap-4 overflow-hidden lg:flex-row">
        {/* Terminal */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}
          className="flex min-h-[360px] w-full flex-col rounded-xl border border-[var(--border)] shadow-sm overflow-hidden lg:min-h-0 lg:w-[60%]">
          <div className="flex items-center gap-3 border-b border-white/5 bg-[#0a0a0f] px-4 py-3">
            <div className="flex gap-1.5"><span className="h-3 w-3 rounded-full bg-red-500" /><span className="h-3 w-3 rounded-full bg-yellow-500" /><span className="h-3 w-3 rounded-full bg-green-500" /></div>
            <div className="flex items-center gap-2 text-xs text-gray-400 font-mono"><Terminal className="h-3.5 w-3.5" />vanna-mission-control</div>
            <div className={cn("ml-2 flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium", sseStatus === "live" ? "bg-emerald-500/10 text-emerald-400" : "bg-gray-500/10 text-gray-400")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", sseStatus === "live" ? "bg-emerald-400 animate-pulse" : "bg-gray-500")} />{sseStatus}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="text-[10px] text-gray-600 font-mono">→ {selectedAgent.name}</span>
              <button onClick={() => setHistory([{ id: "cleared", type: "system", text: "Terminal cleared.", timestamp: now() }])} className="rounded p-1 text-gray-600 hover:text-gray-400">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto bg-[#0a0a0f] px-4 py-3 font-mono text-sm" onClick={() => inputRef.current?.focus()}>
            <AnimatePresence mode="popLayout">
              {history.map((entry, idx) => (
                <motion.div key={entry.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.1 }} className="mb-2">
                  {entry.type === "command" ? (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 text-gray-600 select-none text-xs">[{entry.timestamp}]</span>
                      <span className="text-emerald-400"><span className="text-violet-400">$</span> {entry.text}</span>
                    </div>
                  ) : entry.type === "system" ? (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 text-gray-600 select-none text-xs">[{entry.timestamp}]</span>
                      <pre className="whitespace-pre-wrap text-blue-400/70 text-xs leading-relaxed">{entry.text}</pre>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <span className="shrink-0 text-gray-600 select-none text-xs">[{entry.timestamp}]</span>
                      <pre className={cn("whitespace-pre-wrap leading-relaxed text-xs", entry.success === false ? "text-red-400" : "text-gray-300")}>
                        {idx === history.length - 1 && isTyping ? <TypingResponse text={entry.text} onComplete={() => setIsTyping(false)} /> : entry.text}
                      </pre>
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
            <div ref={terminalEndRef} />
          </div>

          <div className="flex items-center gap-2 border-t border-white/5 bg-[#0a0a0f] px-4 py-3">
            <span className="font-mono text-sm text-violet-400 select-none">$</span>
            <input ref={inputRef} type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
              placeholder={isTyping ? "executing..." : "Enter command... (↑↓ history)"} disabled={isTyping}
              className="flex-1 bg-transparent font-mono text-sm text-emerald-400 placeholder:text-gray-600 outline-none disabled:opacity-50" autoFocus />
            <button onClick={() => handleSubmit()} disabled={isTyping || !input.trim()}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-white bg-gradient-to-r from-violet-600 to-rose-500 hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed">
              {isTyping ? <RotateCw className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
              {isTyping ? "Running" : "Send"}
            </button>
          </div>
        </motion.div>

        {/* Right Panel */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4, delay: 0.1 }}
          className="flex w-full flex-col gap-4 overflow-y-auto lg:w-[40%]">
          {/* Quick Commands */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">Quick Commands</h3>
            <div className="grid grid-cols-2 gap-2">
              {quickCommands.map((qc) => {
                const Icon = qc.icon;
                return (
                  <button key={qc.label} onClick={() => handleSubmit(qc.command)} disabled={isTyping}
                    className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition-all hover:bg-[var(--muted)] hover:border-violet-500/30 disabled:opacity-50 disabled:cursor-not-allowed">
                    <Icon className="h-3.5 w-3.5 shrink-0 text-violet-400" />{qc.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target Agent */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">Target Agent</h3>
            {loadingAgents ? <div className="h-10 rounded-lg bg-[var(--muted)] animate-pulse" /> : (
              <div className="relative">
                <button onClick={() => setAgentDropdownOpen(o => !o)}
                  className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 text-sm text-[var(--foreground)] hover:border-violet-500/50">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
                    <span className="font-medium truncate">{selectedAgent.name}</span>
                    {selectedAgent.model && <span className="text-[10px] text-[var(--muted-foreground)] truncate hidden sm:block">{selectedAgent.model.split("/").pop()}</span>}
                  </div>
                  <ChevronDown className={cn("h-4 w-4 text-[var(--muted-foreground)] transition-transform shrink-0", agentDropdownOpen && "rotate-180")} />
                </button>
                <AnimatePresence>
                  {agentDropdownOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setAgentDropdownOpen(false)} />
                      <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }}
                        className="absolute z-20 mt-1 w-full max-h-52 overflow-y-auto rounded-lg border border-[var(--border)] bg-[var(--card)] shadow-lg">
                        {agents.map(agent => (
                          <button key={agent.id} onClick={() => { setSelectedAgent(agent); setAgentDropdownOpen(false); }}
                            className={cn("flex w-full items-center gap-3 px-3 py-2 text-xs transition-colors hover:bg-[var(--muted)]", selectedAgent.id === agent.id ? "text-violet-400 bg-violet-500/5" : "text-[var(--foreground)]")}>
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span className="font-medium truncate">{agent.name}</span>
                            {agent.model && <span className="ml-auto text-[10px] text-[var(--muted-foreground)] shrink-0">{agent.model.split("/").pop()}</span>}
                          </button>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Command History */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Command History</h3>
              <span className="text-[10px] text-[var(--muted-foreground)]">click to re-run</span>
            </div>
            {recentCommands.length === 0 ? <p className="text-xs text-[var(--muted-foreground)] text-center py-4">No commands yet</p> : (
              <div className="space-y-1.5">
                {recentCommands.slice(0, 8).map(rc => (
                  <div key={rc.id} onClick={() => setInput(rc.input.replace("...", ""))}
                    className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 cursor-pointer hover:border-violet-500/30 hover:bg-violet-500/5 transition-colors">
                    {statusIcon(rc.status)}
                    <span className="flex-1 truncate font-mono text-[11px] text-[var(--foreground)]">{rc.input}</span>
                    <span className="shrink-0 text-[10px] text-[var(--muted-foreground)]">{new Date(rc.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false })}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Live Stats */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-[var(--foreground)]">System Stats</h3>
              <span className={cn("flex items-center gap-1 text-[10px] font-medium", sseStatus === "live" ? "text-emerald-400" : "text-gray-500")}>
                <span className={cn("h-1.5 w-1.5 rounded-full", sseStatus === "live" ? "bg-emerald-400 animate-pulse" : "bg-gray-500")} />
                {sseStatus === "live" ? "Live" : "Static"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Agents", value: liveStats.totalAgents.toString(), pct: 100, icon: Cpu, color: "from-violet-500 to-violet-400" },
                { label: "Active", value: liveStats.activeAgents.toString(), pct: liveStats.totalAgents > 0 ? (liveStats.activeAgents / liveStats.totalAgents) * 100 : 0, icon: Activity, color: "from-emerald-500 to-emerald-400" },
                { label: "Logs", value: liveStats.totalLogs.toString(), pct: Math.min((liveStats.totalLogs / 200) * 100, 100), icon: HardDrive, color: "from-rose-500 to-rose-400" },
                { label: "Commands", value: recentCommands.length.toString(), pct: Math.min(recentCommands.length * 10, 100), icon: Layers, color: "from-amber-500 to-amber-400" },
              ].map(stat => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
                    <div className="flex items-center gap-2 mb-2"><Icon className="h-3.5 w-3.5 text-[var(--muted-foreground)]" /><span className="text-xs text-[var(--muted-foreground)]">{stat.label}</span></div>
                    <p className="text-lg font-bold text-[var(--foreground)] mb-2">{stat.value}</p>
                    <div className="h-1.5 w-full rounded-full bg-[var(--muted)]">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${stat.pct}%` }} transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
                        className={cn("h-full rounded-full bg-gradient-to-r", stat.color)} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}