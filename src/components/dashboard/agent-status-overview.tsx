"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, animate } from "framer-motion";
import { Activity, Pause, Zap, AlertTriangle } from "lucide-react";
import { useAgents } from "@/hooks/use-agents";

function AnimatedCounter({ target }: { target: number }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  useEffect(() => {
    if (!isInView) return;
    const c = animate(0, target, { duration: 1.2, ease: "easeOut", onUpdate: (v) => setDisplay(Math.round(v)) });
    return () => c.stop();
  }, [isInView, target]);
  return <span ref={ref}>{display}</span>;
}

export function AgentStatusOverview() {
  const { data, isLoading } = useAgents();
  const agents = data?.agents || [];

  const counts = {
    active: agents.filter((a: { status: string }) => a.status === "ACTIVE").length,
    idle:   agents.filter((a: { status: string }) => a.status === "IDLE").length,
    busy:   agents.filter((a: { status: string }) => a.status === "BUSY").length,
    error:  agents.filter((a: { status: string }) => a.status === "ERROR" || a.status === "OFFLINE").length,
  };
  const total = agents.length;

  const statuses = [
    { label: "Active", count: counts.active, icon: Activity, color: "text-emerald-400", bgColor: "bg-emerald-500/10", borderColor: "border-emerald-500/20" },
    { label: "Idle",   count: counts.idle,   icon: Pause,     color: "text-amber-400",  bgColor: "bg-amber-500/10",  borderColor: "border-amber-500/20" },
    { label: "Busy",   count: counts.busy,   icon: Zap,       color: "text-blue-400",   bgColor: "bg-blue-500/10",   borderColor: "border-blue-500/20" },
    { label: "Error",  count: counts.error,  icon: AlertTriangle, color: "text-red-400", bgColor: "bg-red-500/10",  borderColor: "border-red-500/20" },
  ];

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Agent Status Overview</h3>
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {isLoading ? "Loading..." : `${total} real agents deployed`}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="text-xs font-medium text-emerald-400">Live</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statuses.map((s) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} whileHover={{ scale: 1.02 }} className={`rounded-lg border ${s.borderColor} ${s.bgColor} p-4`}>
              <div className="flex items-center gap-2">
                <div className={`rounded-md p-1.5 ${s.bgColor}`}><Icon className={`h-4 w-4 ${s.color}`} /></div>
                <span className="text-xs font-medium text-[var(--muted-foreground)]">{s.label}</span>
              </div>
              <div className={`mt-3 text-2xl font-bold ${s.color}`}>
                <AnimatedCounter target={s.count} />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}