"use client";

import { motion } from "framer-motion";
import { Trophy, Medal } from "lucide-react";
import { cn } from "@/lib/utils";

interface AgentEntry {
  rank: number;
  name: string;
  role: string;
  tasksCompleted: number;
  maxTasks: number;
  avatar?: string;
}

interface AgentLeaderboardProps {
  agents: AgentEntry[];
  title: string;
  subtitle?: string;
  index?: number;
}

const rankColors: Record<number, string> = {
  1: "text-amber-400",
  2: "text-gray-300",
  3: "text-amber-600",
};

const barColors: Record<number, string> = {
  1: "bg-gradient-to-r from-violet-600 to-rose-500",
  2: "bg-gradient-to-r from-violet-600 to-violet-400",
  3: "bg-gradient-to-r from-blue-600 to-blue-400",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function AgentLeaderboard({
  agents,
  title,
  subtitle,
  index = 0,
}: AgentLeaderboardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          {title}
        </h3>
        {subtitle && (
          <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        {agents.map((agent, i) => {
          const pct = (agent.tasksCompleted / agent.maxTasks) * 100;

          return (
            <motion.div
              key={agent.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: 0.15 + i * 0.06 }}
              className="flex items-center gap-3"
            >
              {/* Rank */}
              <div className="flex w-6 shrink-0 items-center justify-center">
                {agent.rank <= 3 ? (
                  agent.rank === 1 ? (
                    <Trophy
                      className={cn("h-4 w-4", rankColors[agent.rank])}
                    />
                  ) : (
                    <Medal
                      className={cn("h-4 w-4", rankColors[agent.rank])}
                    />
                  )
                ) : (
                  <span className="text-xs font-medium text-[var(--muted-foreground)]">
                    {agent.rank}
                  </span>
                )}
              </div>

              {/* Avatar */}
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-bold text-violet-400">
                {getInitials(agent.name)}
              </div>

              {/* Info + Bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="truncate">
                    <span className="text-xs font-semibold text-[var(--foreground)]">
                      {agent.name}
                    </span>
                    <span className="ml-2 text-[10px] text-[var(--muted-foreground)]">
                      {agent.role}
                    </span>
                  </div>
                  <span className="ml-2 shrink-0 text-xs font-semibold text-[var(--foreground)]">
                    {agent.tasksCompleted}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.3 + i * 0.08,
                      ease: "easeOut" as const,
                    }}
                    className={cn(
                      "h-full rounded-full",
                      barColors[agent.rank] || "bg-violet-500/60"
                    )}
                  />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
