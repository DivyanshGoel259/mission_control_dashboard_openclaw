"use client";

import { motion } from "framer-motion";
import { ArrowRight, Layers, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const PROVIDER_BADGE_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  ANTHROPIC: { bg: "bg-amber-500/10", text: "text-amber-400", dot: "bg-amber-400" },
  OPENAI: { bg: "bg-emerald-500/10", text: "text-emerald-400", dot: "bg-emerald-400" },
  GOOGLE: { bg: "bg-blue-500/10", text: "text-blue-400", dot: "bg-blue-400" },
};

interface ModelBadge {
  name: string;
  provider: "ANTHROPIC" | "OPENAI" | "GOOGLE";
  role: string;
}

interface AgentCombo {
  agentName: string;
  agentRole: string;
  models: ModelBadge[];
}

const AGENT_COMBOS: AgentCombo[] = [
  {
    agentName: "Arjun CEO",
    agentRole: "Strategic Leadership",
    models: [
      { name: "Claude Opus 4", provider: "ANTHROPIC", role: "reasoning" },
      { name: "GPT-4.1", provider: "OPENAI", role: "analysis" },
      { name: "Gemini 2.5 Pro", provider: "GOOGLE", role: "creative" },
    ],
  },
  {
    agentName: "Dev Frontend",
    agentRole: "UI Development",
    models: [
      { name: "Claude Sonnet 4", provider: "ANTHROPIC", role: "coding" },
      { name: "Codex Mini", provider: "OPENAI", role: "review" },
    ],
  },
  {
    agentName: "Simran Content",
    agentRole: "Content Creation",
    models: [
      { name: "Gemini 2.5 Pro", provider: "GOOGLE", role: "creative" },
      { name: "Claude Haiku 4.5", provider: "ANTHROPIC", role: "speed" },
    ],
  },
];

function ModelBadgeChip({ model }: { model: ModelBadge }) {
  const style = PROVIDER_BADGE_STYLES[model.provider];
  return (
    <div className="flex flex-col items-center gap-1">
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-medium",
          style.bg,
          style.text
        )}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
        {model.name}
      </span>
      <span className="text-[10px] text-[var(--muted-foreground)]">{model.role}</span>
    </div>
  );
}

function ComboCard({ combo, index }: { combo: AgentCombo; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15 + index * 0.1, duration: 0.35, ease: "easeOut" as const }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm"
    >
      {/* Agent Header */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-rose-500 shadow-md shadow-violet-500/20">
          <Layers className="h-5 w-5 text-white" />
        </div>
        <div>
          <h4 className="text-sm font-bold text-[var(--foreground)]">{combo.agentName}</h4>
          <p className="text-xs text-[var(--muted-foreground)]">{combo.agentRole}</p>
        </div>
      </div>

      {/* Model Chain */}
      <div className="flex flex-wrap items-center gap-2">
        {combo.models.map((model, i) => (
          <div key={model.name + model.role} className="flex items-center gap-2">
            <ModelBadgeChip model={model} />
            {i < combo.models.length - 1 && (
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted-foreground)]" />
            )}
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function ModelMixBuilder() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.4, ease: "easeOut" as const }}
      className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm"
    >
      {/* Section Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-rose-500">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[var(--foreground)]">
            Multi-Model Agent Configuration
          </h3>
          <p className="text-sm text-[var(--muted-foreground)]">
            Agents can combine multiple AI models for different tasks, leveraging each
            model&apos;s strengths for optimal performance across reasoning, coding, and
            creative work.
          </p>
        </div>
      </div>

      {/* Agent Combos Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {AGENT_COMBOS.map((combo, i) => (
          <ComboCard key={combo.agentName} combo={combo} index={i} />
        ))}
      </div>
    </motion.div>
  );
}
