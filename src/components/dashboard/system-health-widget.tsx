"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Server, Users, CheckCircle2, Timer, Loader2 } from "lucide-react";
import { useAgents, useAnalytics } from "@/hooks/use-agents";

function UptimeRing({ percentage }: { percentage: number }) {
  const ref = useRef<SVGSVGElement>(null);
  const isInView = useInView(ref, { once: true });
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;
  return (
    <svg ref={ref} width="100" height="100" viewBox="0 0 100 100" className="shrink-0">
      <circle cx="50" cy="50" r={radius} fill="none" stroke="var(--border)" strokeWidth="6" />
      <motion.circle
        cx="50" cy="50" r={radius} fill="none"
        stroke="url(#uptimeGrad)" strokeWidth="6" strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={isInView ? { strokeDashoffset: offset } : {}}
        transition={{ duration: 1.5, ease: "easeOut" }}
        style={{ transformOrigin: "50% 50%", transform: "rotate(-90deg)" }}
      />
      <defs>
        <linearGradient id="uptimeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
      </defs>
      <text x="50" y="46" textAnchor="middle" className="fill-[var(--foreground)]" fontSize="13" fontWeight="bold">{percentage}%</text>
      <text x="50" y="60" textAnchor="middle" className="fill-[var(--muted-foreground)]" fontSize="8">uptime</text>
    </svg>
  );
}

export function SystemHealthWidget() {
  const { data: agentsData, isLoading: agentsLoading } = useAgents();
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const agents = agentsData?.agents || [];
  const total = agents.length;
  const active = agents.filter((a: { status: string }) => a.status === "ACTIVE").length;
  const uptime = total > 0 ? Math.round((active / total) * 100) : 100;

  const isLoading = agentsLoading || analyticsLoading;

  const stats = [
    { icon: Users,        label: "Total Agents",      value: isLoading ? "..." : String(total) },
    { icon: CheckCircle2, label: "Tasks Completed",   value: isLoading ? "..." : String(analytics?.tasksCompleted ?? 0) },
    { icon: Timer,        label: "Avg Response",      value: isLoading ? "..." : (analytics?.avgResponseTime ?? "—") },
    { icon: Server,       label: "Active Now",         value: isLoading ? "..." : String(active) },
  ];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">System Health</h3>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">Real-time agent fleet status</p>
      </div>
      <div className="flex items-center gap-5">
        <UptimeRing percentage={uptime} />
        <div className="flex flex-1 flex-col gap-2.5">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
                <Icon className="h-3.5 w-3.5" />{label}
              </div>
              <span className="text-xs font-semibold text-[var(--foreground)]">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}