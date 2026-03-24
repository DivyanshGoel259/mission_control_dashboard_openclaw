"use client";

import { motion } from "framer-motion";
import {
  Brain,
  Code,
  Pencil,
  BarChart3,
  MessageCircle,
  Lightbulb,
  Search,
  Target,
  Settings,
  Eye,
  Clock,
  Users,
  Activity,
} from "lucide-react";
import type { AIModel } from "@/types/model";
import { cn } from "@/lib/utils";

const PROVIDER_STYLES: Record<string, { color: string; bg: string; border: string }> = {
  ANTHROPIC: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
  },
  OPENAI: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
  },
  GOOGLE: {
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
  },
};

const CAPABILITY_STYLES: Record<string, { color: string; bg: string; icon: React.ElementType }> = {
  REASONING: { color: "text-violet-400", bg: "bg-violet-500/10", icon: Brain },
  CODING: { color: "text-cyan-400", bg: "bg-cyan-500/10", icon: Code },
  WRITING: { color: "text-rose-400", bg: "bg-rose-500/10", icon: Pencil },
  ANALYSIS: { color: "text-amber-400", bg: "bg-amber-500/10", icon: BarChart3 },
  CONVERSATION: { color: "text-emerald-400", bg: "bg-emerald-500/10", icon: MessageCircle },
  CREATIVE: { color: "text-pink-400", bg: "bg-pink-500/10", icon: Lightbulb },
  REVIEW: { color: "text-orange-400", bg: "bg-orange-500/10", icon: Search },
  PLANNING: { color: "text-indigo-400", bg: "bg-indigo-500/10", icon: Target },
};

function formatContextWindow(tokens: number): string {
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M tokens`;
  return `${(tokens / 1_000).toFixed(0)}K tokens`;
}

interface ModelCardProps {
  model: AIModel;
  index: number;
  mockStats: {
    agentsUsing: number;
    requestsToday: number;
    avgLatency: number;
  };
}

export function ModelCard({ model, index, mockStats }: ModelCardProps) {
  const providerStyle = PROVIDER_STYLES[model.provider] ?? PROVIDER_STYLES.ANTHROPIC;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35, ease: "easeOut" as const }}
      className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm transition-all hover:border-violet-500/30 hover:shadow-md hover:shadow-violet-500/5"
    >
      {/* Header: Provider badge + Status */}
      <div className="mb-4 flex items-start justify-between">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
            providerStyle.bg,
            providerStyle.color,
            providerStyle.border
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              model.provider === "ANTHROPIC" && "bg-amber-400",
              model.provider === "OPENAI" && "bg-emerald-400",
              model.provider === "GOOGLE" && "bg-blue-400"
            )}
          />
          {model.provider}
        </span>

        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
            model.isAvailable
              ? "bg-emerald-500/10 text-emerald-400"
              : "bg-rose-500/10 text-rose-400"
          )}
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              model.isAvailable ? "bg-emerald-400" : "bg-rose-400"
            )}
          />
          {model.isAvailable ? "Available" : "Unavailable"}
        </span>
      </div>

      {/* Model Name + ID */}
      <h3 className="text-lg font-bold text-[var(--foreground)]">{model.name}</h3>
      <p className="mt-1 font-mono text-xs text-[var(--muted-foreground)]">{model.modelId}</p>

      {/* Capabilities */}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {model.capabilities.map((cap) => {
          const capStyle = CAPABILITY_STYLES[cap];
          const Icon = capStyle?.icon ?? Brain;
          return (
            <span
              key={cap}
              className={cn(
                "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium",
                capStyle?.bg ?? "bg-gray-500/10",
                capStyle?.color ?? "text-gray-400"
              )}
            >
              <Icon className="h-3 w-3" />
              {cap}
            </span>
          );
        })}
      </div>

      {/* Specs: Context Window + Cost */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-[var(--background)] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
            Context
          </p>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            {formatContextWindow(model.contextWindow)}
          </p>
        </div>
        <div className="rounded-lg bg-[var(--background)] px-3 py-2">
          <p className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
            Cost / M tokens
          </p>
          <p className="text-sm font-semibold text-[var(--foreground)]">
            <span className="text-emerald-400">${model.costPerMToken.input}</span>
            {" / "}
            <span className="text-rose-400">${model.costPerMToken.output}</span>
          </p>
        </div>
      </div>

      {/* Usage Stats */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
          <Users className="h-3.5 w-3.5" />
          <span>
            <span className="font-medium text-[var(--foreground)]">{mockStats.agentsUsing}</span>{" "}
            agents
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
          <Activity className="h-3.5 w-3.5" />
          <span>
            <span className="font-medium text-[var(--foreground)]">
              {mockStats.requestsToday.toLocaleString()}
            </span>{" "}
            reqs
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)]">
          <Clock className="h-3.5 w-3.5" />
          <span>
            <span className="font-medium text-[var(--foreground)]">{mockStats.avgLatency}s</span>{" "}
            avg
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-5 flex gap-2">
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-3 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90">
          <Settings className="h-3.5 w-3.5" />
          Configure
        </button>
        <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-xs font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--card)]">
          <Eye className="h-3.5 w-3.5" />
          View Details
        </button>
      </div>
    </motion.div>
  );
}
