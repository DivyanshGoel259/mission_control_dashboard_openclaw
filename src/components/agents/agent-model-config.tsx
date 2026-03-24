"use client";

import { motion } from "framer-motion";
import { Plus, Pencil, Cpu, Brain, Code2, PenTool, BarChart3, Sparkles, MessageCircle, ClipboardList, Eye } from "lucide-react";

type ModelCapability =
  | "REASONING"
  | "CODING"
  | "WRITING"
  | "ANALYSIS"
  | "CREATIVE"
  | "CONVERSATION"
  | "PLANNING"
  | "REVIEW";

type ModelProvider = "ANTHROPIC" | "OPENAI" | "GOOGLE" | "META" | "CUSTOM";

interface ModelConfig {
  id: string;
  capability: ModelCapability;
  provider: ModelProvider;
  modelId: string;
  temperature: number;
  maxTokens: number;
}

const capabilityIcons: Record<ModelCapability, React.ElementType> = {
  REASONING: Brain,
  CODING: Code2,
  WRITING: PenTool,
  ANALYSIS: BarChart3,
  CREATIVE: Sparkles,
  CONVERSATION: MessageCircle,
  PLANNING: ClipboardList,
  REVIEW: Eye,
};

const capabilityColors: Record<ModelCapability, string> = {
  REASONING: "text-violet-400 bg-violet-500/10",
  CODING: "text-emerald-400 bg-emerald-500/10",
  WRITING: "text-rose-400 bg-rose-500/10",
  ANALYSIS: "text-blue-400 bg-blue-500/10",
  CREATIVE: "text-amber-400 bg-amber-500/10",
  CONVERSATION: "text-cyan-400 bg-cyan-500/10",
  PLANNING: "text-indigo-400 bg-indigo-500/10",
  REVIEW: "text-teal-400 bg-teal-500/10",
};

const providerLogos: Record<ModelProvider, { label: string; color: string }> = {
  ANTHROPIC: { label: "Anthropic", color: "text-orange-400" },
  OPENAI: { label: "OpenAI", color: "text-emerald-400" },
  GOOGLE: { label: "Google", color: "text-blue-400" },
  META: { label: "Meta", color: "text-blue-500" },
  CUSTOM: { label: "Custom", color: "text-gray-400" },
};

interface AgentModelConfigProps {
  configs: ModelConfig[];
}

export function AgentModelConfig({ configs }: AgentModelConfigProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-violet-400" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Model Configuration
          </h3>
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
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">
                Capability
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">
                Provider
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">
                Model
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">
                Temp
              </th>
              <th className="px-4 py-2.5 text-left text-xs font-medium text-[var(--muted-foreground)]">
                Max Tokens
              </th>
              <th className="px-4 py-2.5 text-right text-xs font-medium text-[var(--muted-foreground)]">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {configs.map((config, idx) => {
              const Icon = capabilityIcons[config.capability];
              const capColors = capabilityColors[config.capability];
              const provider = providerLogos[config.provider];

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
                      <div
                        className={`rounded-md p-1.5 ${capColors}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="text-xs font-medium text-[var(--foreground)]">
                        {config.capability}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium ${provider.color}`}>
                      {provider.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[var(--muted)]/50 px-2 py-0.5 font-mono text-xs text-[var(--foreground)]">
                      {config.modelId}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[var(--muted-foreground)]">
                      {config.temperature}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-xs text-[var(--muted-foreground)]">
                      {config.maxTokens.toLocaleString()}
                    </span>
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
    </motion.div>
  );
}
