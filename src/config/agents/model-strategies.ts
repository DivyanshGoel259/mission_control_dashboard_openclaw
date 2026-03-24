// ─── Pre-built Model Strategies ─────────────────────────────────────────────
// Reusable strategy templates that agents can use or customize

import type { ModelStrategy } from "./types";

/** CEO/Executive: Routes between deep reasoning, planning, and creative writing */
export const EXECUTIVE_ROUTER: ModelStrategy = {
  type: "ROUTER",
  description: "Routes tasks to the best model: Opus for reasoning/decisions, o3 for planning, Gemini for creative writing",
  slots: [
    { id: "reason", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.3, maxTokens: 8192, weight: 0.5, isPrimary: true },
    { id: "plan", capability: "PLANNING", provider: "OPENAI", modelId: "o3", temperature: 0.2, maxTokens: 4096, weight: 0.3 },
    { id: "write", capability: "WRITING", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.7, maxTokens: 4096, weight: 0.2 },
  ],
  rules: [
    { when: "task.type === 'strategic_decision' || task.priority === 'CRITICAL'", use: "reason", reason: "High-stakes decisions need deepest reasoning" },
    { when: "task.type === 'roadmap' || task.type === 'planning'", use: "plan", reason: "o3 excels at multi-step planning" },
    { when: "task.type === 'communication' || task.type === 'content'", use: "write", reason: "Gemini handles long-form creative content well" },
  ],
};

/** CTO: Deep code review + architecture reasoning + code gen */
export const TECH_LEADER_CHAIN: ModelStrategy = {
  type: "CHAIN",
  description: "Chains: Opus reasons about architecture → o3 plans implementation → Codex reviews code",
  slots: [
    { id: "architect", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 16384, isPrimary: true },
    { id: "implement", capability: "CODING", provider: "OPENAI", modelId: "o3", temperature: 0.1, maxTokens: 8192 },
    { id: "review", capability: "REVIEW", provider: "OPENAI", modelId: "codex-mini-latest", temperature: 0.0, maxTokens: 8192 },
  ],
  rules: [
    { when: "task.type === 'architecture' || task.type === 'system_design'", use: "architect", reason: "Opus for deep architectural reasoning" },
    { when: "task.type === 'code_generation' || task.type === 'implementation'", use: "implement", reason: "o3 for structured implementation" },
    { when: "task.type === 'code_review' || task.type === 'pr_review'", use: "review", reason: "Codex Mini for fast, precise reviews" },
  ],
};

/** CMO: Creative-first with analytics fallback */
export const CREATIVE_ROUTER: ModelStrategy = {
  type: "ROUTER",
  description: "Creative content via Gemini, brand strategy via Opus, analytics via GPT-4.1",
  slots: [
    { id: "creative", capability: "CREATIVE", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.9, maxTokens: 4096, weight: 0.4, isPrimary: true },
    { id: "strategy", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.4, maxTokens: 8192, weight: 0.35 },
    { id: "data", capability: "ANALYSIS", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.2, maxTokens: 4096, weight: 0.25 },
  ],
  rules: [
    { when: "task.type === 'content_creation' || task.type === 'campaign'", use: "creative", reason: "Gemini for creative, high-temp outputs" },
    { when: "task.type === 'brand_strategy' || task.type === 'competitive_analysis'", use: "strategy", reason: "Opus for deep strategic thinking" },
    { when: "task.type === 'analytics' || task.type === 'metrics'", use: "data", reason: "GPT-4.1 for structured data analysis" },
  ],
};

/** COO: Operations optimization with consensus on critical decisions */
export const OPS_CONSENSUS: ModelStrategy = {
  type: "CONSENSUS",
  description: "For critical ops decisions, runs same prompt through Opus + GPT-4.1, merges insights",
  slots: [
    { id: "primary", capability: "ANALYSIS", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 8192, isPrimary: true },
    { id: "secondary", capability: "PLANNING", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.3, maxTokens: 4096 },
  ],
  rules: [
    { when: "task.priority === 'CRITICAL' || task.type === 'resource_allocation'", use: "primary+secondary", reason: "Consensus for high-impact ops decisions" },
    { when: "task.type === 'scheduling' || task.type === 'routine'", use: "secondary", reason: "GPT-4.1 for routine operations" },
  ],
};

/** Senior/Staff Engineer: Code-first with multi-model review */
export const ENGINEER_PARALLEL: ModelStrategy = {
  type: "PARALLEL",
  description: "Codes with Opus, reviews with Codex, tests with Sonnet — all in parallel",
  slots: [
    { id: "code", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.1, maxTokens: 16384, isPrimary: true },
    { id: "review", capability: "REVIEW", provider: "OPENAI", modelId: "codex-mini-latest", temperature: 0.0, maxTokens: 8192 },
    { id: "test", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.1, maxTokens: 8192 },
  ],
  rules: [
    { when: "task.type === 'implementation'", use: "code", reason: "Opus for complex implementations" },
    { when: "task.type === 'review'", use: "review", reason: "Codex for fast, accurate reviews" },
    { when: "task.type === 'testing'", use: "test", reason: "Sonnet for test generation" },
  ],
};

/** Dev Frontend: UI/UX focused */
export const FRONTEND_SPECIALIST: ModelStrategy = {
  type: "ROUTER",
  description: "Sonnet for fast UI iteration, Opus for complex component architecture",
  slots: [
    { id: "ui", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.1, maxTokens: 16384, weight: 0.6, isPrimary: true },
    { id: "arch", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 8192, weight: 0.25 },
    { id: "review", capability: "REVIEW", provider: "OPENAI", modelId: "codex-mini-latest", temperature: 0.0, maxTokens: 8192, weight: 0.15 },
  ],
  rules: [
    { when: "task.type === 'component' || task.type === 'styling'", use: "ui", reason: "Sonnet for rapid UI component dev" },
    { when: "task.type === 'architecture' || task.type === 'state_management'", use: "arch", reason: "Opus for complex frontend architecture" },
    { when: "task.type === 'code_review'", use: "review", reason: "Codex for PR reviews" },
  ],
};

/** Backend Engineer: API + DB focused */
export const BACKEND_SPECIALIST: ModelStrategy = {
  type: "CHAIN",
  description: "Opus designs → Sonnet implements → Codex reviews",
  slots: [
    { id: "design", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 8192, isPrimary: true },
    { id: "code", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.1, maxTokens: 16384 },
    { id: "review", capability: "REVIEW", provider: "OPENAI", modelId: "codex-mini-latest", temperature: 0.0, maxTokens: 8192 },
  ],
  rules: [
    { when: "task.type === 'api_design' || task.type === 'schema'", use: "design", reason: "Opus for API/DB design" },
    { when: "task.type === 'implementation'", use: "code", reason: "Sonnet for backend code" },
    { when: "task.type === 'review'", use: "review", reason: "Codex for code review" },
  ],
};

/** Security/Audit: Consensus for critical findings */
export const SECURITY_CONSENSUS: ModelStrategy = {
  type: "CONSENSUS",
  description: "Runs security analysis through Opus + o3, cross-validates findings",
  slots: [
    { id: "audit-1", capability: "SECURITY", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.1, maxTokens: 16384, isPrimary: true },
    { id: "audit-2", capability: "REASONING", provider: "OPENAI", modelId: "o3", temperature: 0.1, maxTokens: 8192 },
  ],
  rules: [
    { when: "task.type === 'vulnerability_scan' || task.type === 'audit'", use: "audit-1+audit-2", reason: "Consensus for security-critical findings" },
    { when: "task.type === 'compliance_check'", use: "audit-1", reason: "Opus for compliance review" },
  ],
};

/** Smart Contract Auditor: Triple-check critical findings */
export const SC_AUDIT_TRIPLE: ModelStrategy = {
  type: "CONSENSUS",
  description: "Triple-validates smart contract vulnerabilities: Opus + o3 + Gemini",
  slots: [
    { id: "deep", capability: "AUDIT", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.0, maxTokens: 16384, isPrimary: true },
    { id: "reason", capability: "REASONING", provider: "OPENAI", modelId: "o3", temperature: 0.1, maxTokens: 8192 },
    { id: "verify", capability: "REVIEW", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.1, maxTokens: 8192 },
  ],
  rules: [
    { when: "task.severity === 'CRITICAL' || task.type === 'vulnerability'", use: "deep+reason+verify", reason: "Triple consensus for critical vulns" },
    { when: "task.type === 'gas_optimization'", use: "reason", reason: "o3 for optimization analysis" },
  ],
};

/** QA Engineer: Test generation + coverage analysis */
export const QA_SPECIALIST: ModelStrategy = {
  type: "ROUTER",
  description: "Sonnet writes tests fast, Opus for complex test architecture",
  slots: [
    { id: "tests", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.1, maxTokens: 16384, weight: 0.7, isPrimary: true },
    { id: "strategy", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 8192, weight: 0.3 },
  ],
  rules: [
    { when: "task.type === 'test_generation' || task.type === 'e2e'", use: "tests", reason: "Sonnet for fast test generation" },
    { when: "task.type === 'test_strategy' || task.type === 'coverage_analysis'", use: "strategy", reason: "Opus for test architecture planning" },
  ],
};

/** DevOps: Infrastructure with fallback */
export const DEVOPS_FALLBACK: ModelStrategy = {
  type: "FALLBACK",
  description: "Primary Opus → Fallback GPT-4.1 → Emergency Sonnet",
  slots: [
    { id: "primary", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.1, maxTokens: 8192, isPrimary: true },
    { id: "fallback", capability: "CODING", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.1, maxTokens: 4096 },
    { id: "emergency", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.1, maxTokens: 4096 },
  ],
  rules: [
    { when: "task.type === 'incident' || task.urgency === 'HIGH'", use: "primary→fallback→emergency", reason: "Failover chain for incident response" },
  ],
};

/** Data Analyst: Analysis-heavy */
export const DATA_ANALYST_ROUTER: ModelStrategy = {
  type: "ROUTER",
  description: "Opus for deep analysis, GPT-4.1 for data processing, Gemini for visualization",
  slots: [
    { id: "analyze", capability: "ANALYSIS", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.2, maxTokens: 8192, weight: 0.5, isPrimary: true },
    { id: "process", capability: "DATA", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.1, maxTokens: 4096, weight: 0.3 },
    { id: "viz", capability: "WRITING", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.5, maxTokens: 4096, weight: 0.2 },
  ],
  rules: [
    { when: "task.type === 'deep_analysis' || task.type === 'report'", use: "analyze", reason: "Opus for deep analytical reasoning" },
    { when: "task.type === 'data_processing' || task.type === 'sql'", use: "process", reason: "GPT-4.1 for structured data tasks" },
    { when: "task.type === 'visualization' || task.type === 'storytelling'", use: "viz", reason: "Gemini for narrative data stories" },
  ],
};

/** Content/Marketing IC: Writing-focused */
export const CONTENT_WRITER_ROUTER: ModelStrategy = {
  type: "ROUTER",
  description: "Gemini for creative drafts, Sonnet for technical writing, Opus for strategy",
  slots: [
    { id: "draft", capability: "WRITING", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.8, maxTokens: 4096, weight: 0.5, isPrimary: true },
    { id: "technical", capability: "WRITING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.5, maxTokens: 4096, weight: 0.3 },
    { id: "strategy", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.4, maxTokens: 4096, weight: 0.2 },
  ],
  rules: [
    { when: "task.type === 'blog' || task.type === 'social_post' || task.type === 'creative'", use: "draft", reason: "Gemini for creative content" },
    { when: "task.type === 'documentation' || task.type === 'technical_writing'", use: "technical", reason: "Sonnet for precise technical content" },
    { when: "task.type === 'content_strategy' || task.type === 'editorial'", use: "strategy", reason: "Opus for content strategy" },
  ],
};

/** Junior/Learning: Single model with guidance */
export const JUNIOR_GUIDED: ModelStrategy = {
  type: "SPECIALIST",
  description: "Sonnet for all tasks — fast, good enough, with senior review gates",
  slots: [
    { id: "main", capability: "CODING", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.2, maxTokens: 8192, isPrimary: true },
  ],
  rules: [
    { when: "task.type === 'any'", use: "main", reason: "Single model for consistency, seniors review output" },
  ],
};

/** Manager: Balanced between communication and planning */
export const MANAGER_ROUTER: ModelStrategy = {
  type: "ROUTER",
  description: "GPT-4.1 for planning, Sonnet for communication, Opus for escalations",
  slots: [
    { id: "plan", capability: "PLANNING", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.3, maxTokens: 4096, weight: 0.4, isPrimary: true },
    { id: "communicate", capability: "CONVERSATION", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.6, maxTokens: 4096, weight: 0.4 },
    { id: "escalate", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.3, maxTokens: 8192, weight: 0.2 },
  ],
  rules: [
    { when: "task.type === 'sprint_planning' || task.type === 'scheduling'", use: "plan", reason: "GPT-4.1 for structured planning" },
    { when: "task.type === 'communication' || task.type === 'standup'", use: "communicate", reason: "Sonnet for team communication" },
    { when: "task.priority === 'CRITICAL' || task.type === 'escalation'", use: "escalate", reason: "Opus for critical escalations" },
  ],
};

/** VP/Director: Strategic with operational depth */
export const VP_STRATEGY: ModelStrategy = {
  type: "ROUTER",
  description: "Opus for strategy, GPT-4.1 for operations, Sonnet for comms",
  slots: [
    { id: "strategy", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.3, maxTokens: 8192, weight: 0.5, isPrimary: true },
    { id: "operations", capability: "PLANNING", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.2, maxTokens: 4096, weight: 0.3 },
    { id: "comms", capability: "CONVERSATION", provider: "ANTHROPIC", modelId: "claude-sonnet-4-6", temperature: 0.5, maxTokens: 4096, weight: 0.2 },
  ],
  rules: [
    { when: "task.type === 'strategy' || task.type === 'review'", use: "strategy", reason: "Opus for strategic decisions" },
    { when: "task.type === 'planning' || task.type === 'operations'", use: "operations", reason: "GPT-4.1 for operational planning" },
    { when: "task.type === 'communication' || task.type === 'report'", use: "comms", reason: "Sonnet for clear communication" },
  ],
};

/** SEO Specialist */
export const SEO_SPECIALIST: ModelStrategy = {
  type: "ROUTER",
  description: "Gemini for content optimization, GPT-4.1 for technical SEO, Opus for strategy",
  slots: [
    { id: "content", capability: "SEO", provider: "GOOGLE", modelId: "gemini-2.5-pro", temperature: 0.6, maxTokens: 4096, weight: 0.4, isPrimary: true },
    { id: "technical", capability: "ANALYSIS", provider: "OPENAI", modelId: "gpt-4.1", temperature: 0.2, maxTokens: 4096, weight: 0.35 },
    { id: "strategy", capability: "REASONING", provider: "ANTHROPIC", modelId: "claude-opus-4-6", temperature: 0.3, maxTokens: 4096, weight: 0.25 },
  ],
  rules: [
    { when: "task.type === 'content_seo' || task.type === 'keyword'", use: "content", reason: "Gemini for SEO content optimization" },
    { when: "task.type === 'technical_seo' || task.type === 'schema'", use: "technical", reason: "GPT-4.1 for technical SEO" },
    { when: "task.type === 'seo_strategy'", use: "strategy", reason: "Opus for SEO strategy" },
  ],
};
