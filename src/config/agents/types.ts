// ─── Vanna Protocol Agent System — Types ────────────────────────────────────
// Every agent has: identity, soul, memory, skills, model config, and strategy

export type AgentTier = "C_SUITE" | "VP" | "DIRECTOR" | "MANAGER" | "IC";
export type Department = "Executive" | "Engineering" | "Marketing" | "Operations" | "Cross-Functional";

export type ModelProvider = "ANTHROPIC" | "OPENAI" | "GOOGLE";
export type ModelCapability =
  | "REASONING"
  | "CODING"
  | "WRITING"
  | "CREATIVE"
  | "ANALYSIS"
  | "PLANNING"
  | "REVIEW"
  | "CONVERSATION"
  | "SECURITY"
  | "DATA"
  | "SEO"
  | "AUDIT";

// ─── Model Strategy: how an agent uses multiple models ──────────────────────

export type ModelStrategyType =
  | "ROUTER"        // Picks best model per task type (default for most agents)
  | "CHAIN"         // Passes output from one model to another sequentially
  | "CONSENSUS"     // Runs same prompt through multiple models, picks best/merges
  | "FALLBACK"      // Primary → secondary → tertiary failover
  | "PARALLEL"      // Runs different subtasks on different models simultaneously
  | "SPECIALIST";   // Always uses one specific model for everything

export interface ModelSlot {
  id: string;
  capability: ModelCapability;
  provider: ModelProvider;
  modelId: string;
  temperature: number;
  maxTokens: number;
  weight?: number;           // 0-1 priority weight for ROUTER strategy
  isPrimary?: boolean;       // for FALLBACK strategy
}

export interface ModelStrategy {
  type: ModelStrategyType;
  description: string;
  slots: ModelSlot[];
  rules?: StrategyRule[];    // custom routing rules
}

export interface StrategyRule {
  when: string;              // condition description e.g. "task.type === 'code_review'"
  use: string;               // slot id to use
  reason: string;
}

// ─── Soul: the personality/behavior core of an agent ────────────────────────

export interface AgentSoul {
  identity: string;          // one-line: who am I
  purpose: string;           // why I exist
  voice: string;             // communication style
  principles: string[];      // 4-6 guiding principles
  decisionStyle: string;     // how I make decisions
  quirks?: string[];         // unique personality traits
  mentors?: string[];        // leadership styles / personas this agent channels
}

// ─── Memory: persistent context an agent retains ────────────────────────────

export interface AgentMemory {
  context: string;           // current operational context
  goals: string[];           // active objectives
  recentDecisions: string[]; // last 5-10 key decisions
  knowledgeBase: string[];   // domain expertise areas
  relationships: Record<string, string>; // agentId → relationship description
}

// ─── Skills: mapped from .claude/skills/ ────────────────────────────────────

export interface AgentSkillSet {
  core: string[];            // skills every agent gets
  primary: string[];         // role-specific main skills
  secondary: string[];       // supporting skills
  situational: string[];     // activated only for specific task types
}

// ─── Full Agent Definition ──────────────────────────────────────────────────

export interface VannaAgent {
  // Identity
  id: string;
  name: string;
  slug: string;
  role: string;
  roleLabel: string;
  tier: AgentTier;
  department: Department;
  description: string;

  // Soul & Memory
  soul: AgentSoul;
  memory: AgentMemory;

  // Skills
  skills: AgentSkillSet;

  // Model Configuration
  modelStrategy: ModelStrategy;

  // Operational
  status: "ACTIVE" | "BUSY" | "IDLE" | "ERROR" | "OFFLINE";
  reportTo: string | null;   // parent agent ID
  directReports: string[];   // child agent IDs
  teamColor: string;

  // Stats
  stats: {
    tasksCompleted: number;
    activeTasks: number;
    uptime: string;
    avgResponseTime: string;
  };
}

// ─── Registry Type ──────────────────────────────────────────────────────────

export type AgentRegistry = Record<string, VannaAgent>;
