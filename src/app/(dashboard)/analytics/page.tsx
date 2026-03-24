"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Download, CheckCircle2, Users, DollarSign, Timer, Loader2, BarChart3,
} from "lucide-react";
import {
  BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line,
} from "recharts";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { MetricCard } from "@/components/analytics/metric-card";

const TIME_RANGES = ["24h", "7d", "30d", "90d"] as const;
type TimeRange = typeof TIME_RANGES[number];

function useAnalyticsData(range: TimeRange) {
  return useQuery({
    queryKey: ["analytics", range],
    queryFn: () => fetch(`/api/analytics?range=${range}`).then(r => r.json()),
    refetchInterval: 30000,
  });
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-xl">
      <p className="mb-1 text-xs font-medium text-[var(--muted-foreground)]">{label}</p>
      {payload.map((e, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: e.color }}>{e.name}: {e.value.toLocaleString()}</p>
      ))}
    </div>
  );
}
function PieTooltip({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number }> }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-xl">
      <p className="mb-1 text-xs font-medium text-[var(--muted-foreground)]">{payload[0].name}</p>
      <p className="text-sm font-semibold text-[var(--foreground)]">{payload[0].value}{typeof payload[0].value === "number" && payload[0].value <= 100 ? "%" : ""}</p>
    </div>
  );
}

function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[280px] flex-col items-center justify-center gap-2">
      <BarChart3 className="h-10 w-10 text-[var(--muted-foreground)]" />
      <p className="text-sm text-[var(--muted-foreground)]">{message}</p>
      <p className="text-xs text-[var(--muted-foreground)]">Data will appear as agents complete tasks</p>
    </div>
  );
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>("30d");
  const { data, isLoading } = useAnalyticsData(timeRange);

  const performanceData = data?.performanceData || [];
  const taskTypeData = data?.taskTypeData || [];
  const modelUsageData = data?.modelUsageData || [];
  const costBreakdownData = data?.costBreakdownData || [];
  const departmentData = data?.departmentData || [];
  const leaderboard = data?.leaderboard || [];

  const hasPerformanceData = performanceData.some((d: { tasks: number }) => d.tasks > 0);
  const hasTaskTypes = taskTypeData.length > 0 && !(taskTypeData.length === 1 && taskTypeData[0].name === "No tasks yet");
  const hasDeptData = departmentData.length > 0;

  return (
    <div>
      <PageHeader title="Analytics" description="Real-time performance metrics from your live agent fleet"
        actions={
          <button className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-4 py-2 text-sm font-medium text-white hover:opacity-90">
            <Download className="h-4 w-4" /> Export Report
          </button>
        }
      />

      {/* Time Range */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-6">
        <div className="inline-flex rounded-lg border border-[var(--border)] bg-[var(--card)] p-1">
          {TIME_RANGES.map(r => (
            <button key={r} onClick={() => setTimeRange(r)}
              className={cn("rounded-md px-4 py-1.5 text-xs font-medium transition-all",
                timeRange === r ? "bg-gradient-to-r from-violet-600 to-rose-500 text-white shadow-sm" : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]")}>
              {r}
            </button>
          ))}
        </div>
      </motion.div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32"><Loader2 className="h-8 w-8 animate-spin text-violet-400" /></div>
      ) : (
        <>
          {/* KPI Cards — real data */}
          <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard icon={CheckCircle2} label="Tasks Completed" value={data?.tasksCompleted ?? 0} trend={0} trendLabel="from DB" index={0} />
            <MetricCard icon={Users} label="Active Agents" value={data?.activeAgents ?? 0} trend={0} trendLabel="from OpenClaw config" index={1} />
            <MetricCard icon={DollarSign} label="Total API Cost" value={data?.totalCost ?? 0} prefix="$" decimals={2} trend={0} trendIsGood={true} trendLabel="Tracking enabled" index={2} />
            <MetricCard icon={Timer} label="Avg Response Time" value={0} suffix="" decimals={0} trend={0} trendIsGood={true} trendLabel={data?.avgResponseTime ?? "< 2s"} index={3} />
          </div>

          {/* Performance Chart + Leaderboard */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
            {/* Performance */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm lg:col-span-3">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Task Performance</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Real tasks created per day from DB</p>
              </div>
              {hasPerformanceData ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={performanceData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={Math.floor(performanceData.length / 7)} />
                      <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} iconType="circle" />
                      <Line type="monotone" dataKey="tasks" name="Tasks Created" stroke="#8b5cf6" strokeWidth={2} dot={false} />
                      <Line type="monotone" dataKey="efficiency" name="Completion %" stroke="#3b82f6" strokeWidth={2} dot={false} strokeDasharray="4 4" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyChart message="No task data yet" />}
            </motion.div>

            {/* Agent Leaderboard */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm lg:col-span-2">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Agent Leaderboard</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Ranked by tasks assigned</p>
              </div>
              <div className="space-y-3">
                {leaderboard.length > 0 ? leaderboard.map((agent: { rank: number; name: string; role: string; tasksCompleted: number; maxTasks: number }, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
                      agent.rank === 1 ? "bg-amber-500/20 text-amber-400" :
                      agent.rank === 2 ? "bg-gray-400/20 text-gray-400" :
                      agent.rank === 3 ? "bg-orange-600/20 text-orange-400" : "bg-[var(--muted)] text-[var(--muted-foreground)]")}>
                      {agent.rank}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-xs font-medium text-[var(--foreground)]">{agent.name}</p>
                        <span className="ml-2 shrink-0 text-xs font-bold text-violet-400">{agent.tasksCompleted}</span>
                      </div>
                      <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[var(--muted)]">
                        <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-rose-500 transition-all"
                          style={{ width: `${agent.maxTasks > 0 ? (agent.tasksCompleted / agent.maxTasks) * 100 : 0}%` }} />
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="flex flex-col items-center py-8 text-center">
                    <Users className="mb-2 h-8 w-8 text-[var(--muted-foreground)]" />
                    <p className="text-xs text-[var(--muted-foreground)]">Assign tasks to agents to see rankings</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>

          {/* Model Usage + Task Type */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Model Usage — from OpenClaw config, always has data */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Model Distribution</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Agents per model — live from OpenClaw config</p>
              </div>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelUsageData} margin={{ top: 5, right: 5, left: -20, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                    <XAxis dataKey="model" tick={{ fontSize: 9, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} interval={0} angle={-25} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="calls" name="Agents" radius={[4, 4, 0, 0]}>
                      {modelUsageData.map((e: { color: string }, i: number) => <Cell key={i} fill={e.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Task Type Distribution */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Task Type Distribution</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Breakdown by category — live from DB</p>
              </div>
              {hasTaskTypes ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={taskTypeData} cx="40%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
                        {taskTypeData.map((_: unknown, i: number) => <Cell key={i} fill={taskTypeData[i].color} />)}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                      <Legend layout="vertical" align="right" verticalAlign="middle" iconSize={8} iconType="circle"
                        formatter={(v: string) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyChart message="No tasks created yet" />}
            </motion.div>
          </div>

          {/* Department Performance + Cost by Provider */}
          <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Department */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Department Performance</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Tasks and completion rate — live from DB</p>
              </div>
              {hasDeptData ? (
                <div className="h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={departmentData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.5} />
                      <XAxis dataKey="dept" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} iconSize={8} iconType="circle" />
                      <Bar dataKey="agents" name="Agents" fill="#10b981" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="tasks" name="Tasks" fill="#8b5cf6" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="efficiency" name="Completion %" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <EmptyChart message="No department data yet" />}
            </motion.div>

            {/* Provider distribution */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }}
              className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm">
              <div className="mb-4">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">Provider Distribution</h3>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Agents per provider — live from OpenClaw config</p>
              </div>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={costBreakdownData} cx="40%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value" stroke="none">
                      {costBreakdownData.map((_: unknown, i: number) => <Cell key={i} fill={costBreakdownData[i].color} />)}
                    </Pie>
                    <Tooltip content={<PieTooltip />} />
                    <Legend layout="vertical" align="right" verticalAlign="middle" iconSize={8} iconType="circle"
                      formatter={(v: string) => <span className="text-xs text-[var(--muted-foreground)]">{v}</span>} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}