"use client";

import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Download, X, RotateCw, ChevronDown, AlertCircle, AlertTriangle,
  Info, Bug, User, BarChart3, Wifi, WifiOff,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { LogEntry, type LogEntryData, type LogLevel } from "@/components/logs/log-entry";
import { LogFilters, type DateRange, type DepartmentFilter } from "@/components/logs/log-filters";
import { cn } from "@/lib/utils";

interface LogStats {
  total: number;
  byLevel: Record<string, number>;
  topCategories: Array<{ name: string; count: number }>;
  mostActive?: [string, number];
  errorRate: string;
}

const CATEGORY_COLORS: Record<string, string> = {
  SYSTEM: "bg-orange-400", TASK: "bg-violet-400", COMMS: "bg-cyan-400",
  DEPLOY: "bg-green-400", AUDIT: "bg-rose-400", MODEL: "bg-indigo-400",
};

export default function LogsPage() {
  const [logs, setLogs] = useState<LogEntryData[]>([]);
  const [stats, setStats] = useState<LogStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [sseStatus, setSseStatus] = useState<"connecting" | "live" | "error" | "off">("connecting");
  const [newCount, setNewCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState<"All" | LogLevel>("All");
  const [agentFilter, setAgentFilter] = useState("All");
  const [departmentFilter, setDepartmentFilter] = useState<DepartmentFilter>("All");
  const [dateRange, setDateRange] = useState<DateRange>("today");
  const [autoScroll, setAutoScroll] = useState(true);
  const [visibleCount, setVisibleCount] = useState(50);

  const sseRef = useRef<EventSource | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // ── Initial load ──────────────────────────────────────────────
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (agentFilter !== "All") params.set("agent", agentFilter);
      if (levelFilter !== "All") params.set("level", levelFilter);
      params.set("limit", "150");
      const res = await fetch("/api/logs?" + params.toString());
      const data = await res.json();
      if (data.logs) {
        setLogs(data.logs);
        if (data.stats) setStats(data.stats);
      }
    } catch (e) {
      console.error("Failed to load logs:", e);
    } finally {
      setLoading(false);
    }
  }, [agentFilter, levelFilter]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  // ── SSE real-time stream ──────────────────────────────────────
  useEffect(() => {
    setSseStatus("connecting");
    const es = new EventSource("/api/events");
    sseRef.current = es;

    es.addEventListener("connected", () => {
      setSseStatus("live");
    });

    es.addEventListener("logs", (e) => {
      const { logs: newLogs } = JSON.parse(e.data);
      if (!newLogs?.length) return;
      setLogs((prev) => {
        const existingIds = new Set(prev.map((l) => l.id));
        const fresh = (newLogs as LogEntryData[]).filter((l) => !existingIds.has(l.id));
        if (fresh.length === 0) return prev;
        setNewCount((n) => n + fresh.length);
        return [...fresh, ...prev].slice(0, 500); // keep max 500 in memory
      });
    });

    es.onerror = () => {
      setSseStatus("error");
      // Reconnect after 10s
      setTimeout(() => {
        if (es.readyState === EventSource.CLOSED) setSseStatus("connecting");
      }, 10000);
    };

    return () => {
      es.close();
      setSseStatus("off");
    };
  }, []);

  // ── Auto-scroll ───────────────────────────────────────────────
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs, autoScroll]);

  // ── Derived agent list for filter dropdown ────────────────────
  const agentOptions = useMemo(() => [...new Set(logs.map((l) => l.agentName))].sort(), [logs]);

  // ── Client-side filtering ────────────────────────────────────
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (levelFilter !== "All" && log.level !== levelFilter) return false;
      if (agentFilter !== "All" && log.agentName !== agentFilter) return false;
      if (departmentFilter !== "All" && log.department !== departmentFilter) return false;
      if (searchQuery &&
        !log.message.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !log.agentName.toLowerCase().includes(searchQuery.toLowerCase())
      ) return false;
      return true;
    });
  }, [logs, searchQuery, levelFilter, agentFilter, departmentFilter]);

  const visibleLogs = filteredLogs.slice(0, visibleCount);

  const hasActiveFilters = searchQuery || levelFilter !== "All" || agentFilter !== "All" ||
    departmentFilter !== "All" || dateRange !== "today";

  function clearFilters() {
    setSearchQuery(""); setLevelFilter("All"); setAgentFilter("All");
    setDepartmentFilter("All"); setDateRange("today");
  }

  // ── Stats (use API stats or compute from loaded logs) ─────────
  const displayStats = useMemo(() => {
    if (stats) return stats;
    const byLevel: Record<string, number> = { INFO: 0, WARN: 0, ERROR: 0, DEBUG: 0 };
    const byCategory: Record<string, number> = {};
    const agentCounts: Record<string, number> = {};
    for (const log of logs) {
      byLevel[log.level] = (byLevel[log.level] || 0) + 1;
      byCategory[log.category] = (byCategory[log.category] || 0) + 1;
      agentCounts[log.agentName] = (agentCounts[log.agentName] || 0) + 1;
    }
    const mostActive = Object.entries(agentCounts).sort((a, b) => b[1] - a[1])[0] as [string, number] | undefined;
    const topCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 6)
      .map(([name, count]) => ({ name, count }));
    return {
      total: logs.length, byLevel, topCategories, mostActive,
      errorRate: logs.length > 0 ? ((byLevel.ERROR / logs.length) * 100).toFixed(1) : "0.0",
    };
  }, [logs, stats]);

  return (
    <div>
      <PageHeader
        title="Activity Logs"
        description="Real-time system activity and agent event log stream"
        actions={
          <div className="flex items-center gap-2">
            {/* SSE Status badge */}
            <div className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
              sseStatus === "live" ? "bg-emerald-500/10 text-emerald-400" :
              sseStatus === "connecting" ? "bg-amber-500/10 text-amber-400" :
              "bg-red-500/10 text-red-400")}>
              {sseStatus === "live" ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {sseStatus === "live" ? "Live" : sseStatus === "connecting" ? "Connecting..." : "Reconnecting..."}
              {newCount > 0 && (
                <span className="ml-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px]">
                  +{newCount} new
                </span>
              )}
            </div>
            {hasActiveFilters && (
              <button onClick={clearFilters}
                className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]">
                <X className="h-4 w-4" /> Clear Filters
              </button>
            )}
            <button
              onClick={() => { fetchLogs(); setNewCount(0); }}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)]">
              <RotateCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90">
              <Download className="h-4 w-4" /> Export Logs
            </button>
          </div>
        }
      />

      <LogFilters
        searchQuery={searchQuery} onSearchChange={setSearchQuery}
        levelFilter={levelFilter} onLevelChange={setLevelFilter}
        agentFilter={agentFilter} onAgentChange={setAgentFilter}
        departmentFilter={departmentFilter} onDepartmentChange={setDepartmentFilter}
        dateRange={dateRange} onDateRangeChange={setDateRange}
        agentOptions={agentOptions}
      />

      <div className="mt-4 flex flex-col gap-4 lg:flex-row">
        {/* ── Log Stream ────────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <div className="flex items-center gap-2">
              <div className={cn("h-2 w-2 rounded-full", sseStatus === "live" ? "bg-emerald-400 animate-pulse" : "bg-amber-400")} />
              <span className="text-sm font-medium text-[var(--foreground)]">Live Stream</span>
              <span className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)]">
                {filteredLogs.length} entries
              </span>
            </div>
            <button onClick={() => setAutoScroll(!autoScroll)}
              className={cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
                autoScroll ? "bg-emerald-500/10 text-emerald-400" : "bg-[var(--muted)] text-[var(--muted-foreground)]")}>
              <RotateCw className={cn("h-3 w-3", autoScroll && "animate-spin")} style={autoScroll ? { animationDuration: "3s" } : undefined} />
              Auto-scroll {autoScroll ? "ON" : "OFF"}
            </button>
          </div>

          <div ref={containerRef} className="divide-y divide-[var(--border)]/50 max-h-[60vh] overflow-y-auto lg:max-h-[calc(100vh-22rem)]">
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <RotateCw className="h-6 w-6 animate-spin text-violet-400" />
                <span className="ml-2 text-sm text-[var(--muted-foreground)]">Loading real logs...</span>
              </div>
            ) : visibleLogs.length > 0 ? (
              <>
                {visibleLogs.map((entry, idx) => <LogEntry key={entry.id} entry={entry} index={idx} />)}
                <div ref={logsEndRef} />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <Info className="mb-3 h-8 w-8 text-[var(--muted-foreground)]" />
                <p className="text-sm font-medium text-[var(--foreground)]">No logs found</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {hasActiveFilters ? "Try adjusting your filters" : "Logs will appear when agents are active"}
                </p>
              </div>
            )}
          </div>

          {visibleCount < filteredLogs.length && (
            <div className="border-t border-[var(--border)] p-3 text-center">
              <button onClick={() => setVisibleCount((prev) => prev + 50)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]">
                <ChevronDown className="h-4 w-4" />
                Load More ({filteredLogs.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </motion.div>

        {/* ── Right Sidebar ──────────────────────────────────────── */}
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-4 lg:w-64 lg:shrink-0 lg:flex lg:flex-col lg:space-y-0">
          {/* Total Logs */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Total Logs</p>
            <p className="mt-1 text-3xl font-bold text-[var(--foreground)]">{displayStats.total.toLocaleString()}</p>
            {newCount > 0 && (
              <p className="mt-1 text-xs text-emerald-400">+{newCount} new since load</p>
            )}
          </div>

          {/* By Level */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">By Level</p>
            <div className="space-y-3">
              {([
                { level: "INFO" as const, icon: Info, color: "bg-blue-400" },
                { level: "WARN" as const, icon: AlertTriangle, color: "bg-amber-400" },
                { level: "ERROR" as const, icon: AlertCircle, color: "bg-red-400" },
                { level: "DEBUG" as const, icon: Bug, color: "bg-gray-400" },
              ]).map((item) => {
                const count = displayStats.byLevel[item.level] || 0;
                const pct = displayStats.total > 0 ? (count / displayStats.total * 100).toFixed(0) : "0";
                return (
                  <div key={item.level}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                        <item.icon className="h-3.5 w-3.5" />{item.level}
                      </span>
                      <span className="font-medium text-[var(--foreground)]">{count}</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--muted)]">
                      <div className={cn("h-1.5 rounded-full transition-all", item.color)} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Most Active Agent */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Most Active</p>
            {displayStats.mostActive ? (
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-rose-500 text-xs font-bold text-white">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{displayStats.mostActive[0]}</p>
                  <p className="text-[11px] text-[var(--muted-foreground)]">{displayStats.mostActive[1]} entries</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--muted-foreground)]">No data yet</p>
            )}
          </div>

          {/* Error Rate */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Error Rate</p>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold text-[var(--foreground)]">{displayStats.errorRate}%</p>
              <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold",
                parseFloat(displayStats.errorRate) < 2 ? "bg-emerald-500/10 text-emerald-400" :
                parseFloat(displayStats.errorRate) < 5 ? "bg-amber-500/10 text-amber-400" : "bg-red-500/10 text-red-400")}>
                {parseFloat(displayStats.errorRate) < 2 ? "Healthy" : parseFloat(displayStats.errorRate) < 5 ? "Warning" : "Critical"}
              </span>
            </div>
          </div>

          {/* Top Categories */}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm col-span-2 lg:col-span-1">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Top Categories</p>
            <div className="space-y-2">
              {displayStats.topCategories.length > 0 ? displayStats.topCategories.map((cat) => (
                <div key={cat.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <div className={cn("h-2 w-2 rounded-full", CATEGORY_COLORS[cat.name] || "bg-gray-400")} />
                    <span className="text-[var(--muted-foreground)]">{cat.name}</span>
                  </div>
                  <span className="font-medium text-[var(--foreground)]">{cat.count}</span>
                </div>
              )) : (
                <p className="text-xs text-[var(--muted-foreground)]">No categories yet</p>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}