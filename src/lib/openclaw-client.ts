import fs from "fs";
import path from "path";

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Types Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export interface OpenClawAgent {
  id: string;
  name: string;
  default?: boolean;
  workspace: string;
  agentDir?: string;
  model: string;
  identity?: { name?: string; emoji?: string; theme?: string; avatar?: string };
  subagents?: { allowAgents?: string[] };
}

export interface OpenClawModel {
  id: string;
  name: string;
  reasoning?: boolean;
  input?: string[];
  cost?: { input: number; output: number; cacheRead: number; cacheWrite: number };
  contextWindow?: number;
}

export interface OpenClawProvider {
  baseUrl?: string;
  apiKey?: string;
  api?: string;
  models?: OpenClawModel[];
}

export interface OpenClawConfig {
  meta?: { lastTouchedVersion?: string; lastTouchedAt?: string };
  agents: {
    defaults: { model?: { primary?: string }; subagents?: Record<string, unknown> };
    list: OpenClawAgent[];
  };
  models?: { providers?: Record<string, OpenClawProvider> };
  bindings?: Array<{ agentId: string; match: Record<string, string> }>;
  channels?: Record<string, unknown>;
  gateway?: { port?: number; auth?: { token?: string } };
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Config Path Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
const OPENCLAW_CONFIG_PATH = path.join(
  process.env.OPENCLAW_CONFIG_PATH || path.join(process.env.USERPROFILE || process.env.HOME || "", ".openclaw"),
  "openclaw.json"
);
const OPENCLAW_BASE = path.dirname(OPENCLAW_CONFIG_PATH);

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Read/Write Config Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export function readConfig(): OpenClawConfig {
  try {
    // Read as buffer to handle BOM (Byte Order Mark) — Windows often saves JSON with UTF-8 BOM
    const buf = fs.readFileSync(OPENCLAW_CONFIG_PATH);
    let raw = buf.toString("utf-8");
    // Strip UTF-8 BOM (\uFEFF) if present
    if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
    // Strip any leading whitespace/newlines before the JSON object
    raw = raw.trim();
    return JSON.parse(raw);
  } catch {
    return { agents: { list: [] }, providers: [], gateway: { port: 18789, auth: { token: "" } } } as unknown as OpenClawConfig;
  }
}

export function writeConfig(config: OpenClawConfig): void {
  const backup = OPENCLAW_CONFIG_PATH + ".bak";
  fs.copyFileSync(OPENCLAW_CONFIG_PATH, backup);
  fs.writeFileSync(OPENCLAW_CONFIG_PATH, JSON.stringify(config, null, 2), "utf-8");
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Gateway API Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
function getGatewayUrl(): string {
  const config = readConfig();
  const port = config.gateway?.port || 18789;
  return `http://localhost:${port}`;
}

function getGatewayToken(): string {
  const config = readConfig();
  return config.gateway?.auth?.token || "";
}

async function gatewayFetch(endpoint: string, options?: RequestInit) {
  const url = `${getGatewayUrl()}${endpoint}`;
  const token = getGatewayToken();
  const res = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...options?.headers },
  });
  if (!res.ok) throw new Error(`Gateway ${res.status}: ${await res.text()}`);
  return res.json();
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Agent Functions Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export function getAgents(): OpenClawAgent[] {
  const config = readConfig();
  return config.agents.list.filter((a) => a.id !== "main");
}

export function getAgent(id: string): OpenClawAgent | undefined {
  const config = readConfig();
  return config.agents.list.find((a) => a.id === id);
}

export function getAgentIdentity(id: string): { name: string; emoji: string } | null {
  const config = readConfig();
  const agent = config.agents.list.find((a) => a.id === id);
  if (!agent) return null;

  const wsDir = agent.workspace.replace("~", process.env.USERPROFILE || "");
  const identityPath = path.join(wsDir, "IDENTITY.md");
  try {
    const content = fs.readFileSync(identityPath, "utf-8");
    const nameMatch = content.match(/\*\*Name:\*\*\s*(.+)/);
    const emojiMatch = content.match(/\*\*Emoji:\*\*\s*(.+)/);
    return { name: nameMatch?.[1]?.trim() || agent.name, emoji: emojiMatch?.[1]?.trim() || "" };
  } catch {
    return { name: agent.name, emoji: "" };
  }
}

export function getAgentSkills(id: string): string[] {
  const config = readConfig();
  const agent = config.agents.list.find((a) => a.id === id);
  if (!agent) return [];

  const wsDir = agent.workspace.replace("~", process.env.USERPROFILE || "");
  const skillsDir = path.join(wsDir, "skills");
  try {
    return fs.readdirSync(skillsDir).filter((f) => {
      const stat = fs.statSync(path.join(skillsDir, f));
      return stat.isDirectory();
    });
  } catch {
    return [];
  }
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Model Functions Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export function getAllModels(): Array<{ provider: string; models: OpenClawModel[] }> {
  const config = readConfig();
  const providers = config.models?.providers || {};
  const result: Array<{ provider: string; models: OpenClawModel[] }> = [];

  // Built-in Anthropic models
  result.push({
    provider: "anthropic",
    models: [
      { id: "claude-opus-4-6", name: "Claude Opus 4", contextWindow: 200000, input: ["text", "image"] },
      { id: "claude-sonnet-4-20250514", name: "Claude Sonnet 4", contextWindow: 200000, input: ["text", "image"] },
      { id: "claude-haiku-3-5-20241022", name: "Claude Haiku 3.5", contextWindow: 200000, input: ["text", "image"] },
    ],
  });

  for (const [name, provider] of Object.entries(providers)) {
    if (provider.models && provider.models.length > 0) {
      result.push({ provider: name, models: provider.models });
    }
  }

  return result;
}

export function updateAgentModel(agentId: string, model: string): boolean {
  const config = readConfig();
  const agent = config.agents.list.find((a) => a.id === agentId);
  if (!agent) return false;
  agent.model = model;
  writeConfig(config);
  return true;
}

export function addModelToProvider(providerName: string, model: OpenClawModel): boolean {
  const config = readConfig();
  if (!config.models) config.models = { providers: {} };
  if (!config.models.providers) config.models.providers = {};
  if (!config.models.providers[providerName]) {
    config.models.providers[providerName] = { models: [] };
  }
  const provider = config.models.providers[providerName];
  if (!provider.models) provider.models = [];
  const exists = provider.models.find((m) => m.id === model.id);
  if (exists) return false;
  provider.models.push(model);
  writeConfig(config);
  return true;
}

export function removeModelFromProvider(providerName: string, modelId: string): boolean {
  const config = readConfig();
  const provider = config.models?.providers?.[providerName];
  if (!provider?.models) return false;
  const idx = provider.models.findIndex((m) => m.id === modelId);
  if (idx === -1) return false;
  provider.models.splice(idx, 1);
  writeConfig(config);
  return true;
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Subagent / Hierarchy Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export function getSubagentAllowlist(agentId: string): string[] {
  const agent = getAgent(agentId);
  return agent?.subagents?.allowAgents || [];
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Bindings / Channels Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export function getBindings(): Array<{ agentId: string; match: Record<string, string> }> {
  const config = readConfig();
  return config.bindings || [];
}

export function getChannelConfig(): Record<string, unknown> {
  const config = readConfig();
  return config.channels || {};
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Gateway Status Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export async function getGatewayStatus(): Promise<{ online: boolean; port: number; version?: string }> {
  try {
    const config = readConfig();
    const port = config.gateway?.port || 18789;
    const res = await fetch(`http://localhost:${port}/health`, {
      signal: AbortSignal.timeout(3000),
    });
    return { online: res.ok, port, version: config.meta?.lastTouchedVersion };
  } catch {
    const config = readConfig();
    return { online: false, port: config.gateway?.port || 18789 };
  }
}

// Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Integration Definitions Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
export interface IntegrationDef {
  id: string;
  name: string;
  category: "communication" | "development" | "marketing" | "analytics" | "storage" | "ai_ml";
  icon: string;
  description: string;
  configFields: Array<{ key: string; label: string; type: "text" | "password" | "select"; required: boolean }>;
  applicableRoles: string[];
}

export const AVAILABLE_INTEGRATIONS: IntegrationDef[] = [
  // Communication
  { id: "telegram", name: "Telegram", category: "communication", icon: "MessageCircle", description: "Send/receive messages via Telegram bot", configFields: [{ key: "botToken", label: "Bot Token", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "slack", name: "Slack", category: "communication", icon: "Hash", description: "Connect to Slack workspace", configFields: [{ key: "botToken", label: "Bot Token", type: "password", required: true }, { key: "appToken", label: "App Token", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "discord", name: "Discord", category: "communication", icon: "MessageSquare", description: "Connect to Discord server", configFields: [{ key: "botToken", label: "Bot Token", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "email", name: "Email (Gmail)", category: "communication", icon: "Mail", description: "Send/receive emails", configFields: [{ key: "credentials", label: "OAuth Credentials", type: "password", required: true }], applicableRoles: ["ALL"] },
  // Development
  { id: "github", name: "GitHub", category: "development", icon: "GitBranch", description: "Manage repos, PRs, issues", configFields: [{ key: "token", label: "Personal Access Token", type: "password", required: true }], applicableRoles: ["CEO", "CTO", "ENGINEERING_MANAGER", "SENIOR_ENGINEER", "FRONTEND_ENGINEER", "BACKEND_ENGINEER", "QA_ENGINEER", "DEVOPS_ENGINEER", "JUNIOR_ENGINEER", "SMART_CONTRACT_AUDITOR", "SECURITY_AUDITOR"] },
  { id: "jira", name: "Jira", category: "development", icon: "ClipboardList", description: "Track tasks and sprints", configFields: [{ key: "url", label: "Jira URL", type: "text", required: true }, { key: "token", label: "API Token", type: "password", required: true }], applicableRoles: ["ALL"] },
  // Marketing
  { id: "twitter", name: "Twitter/X", category: "marketing", icon: "Twitter", description: "Post tweets, monitor mentions", configFields: [{ key: "apiKey", label: "API Key", type: "password", required: true }, { key: "apiSecret", label: "API Secret", type: "password", required: true }], applicableRoles: ["CMO", "MARKETING_MANAGER", "SOCIAL_MEDIA_MANAGER", "CONTENT_WRITER", "COMMUNITY_MANAGER", "SEO_SPECIALIST", "MARKETING_SPECIALIST"] },
  { id: "linkedin", name: "LinkedIn", category: "marketing", icon: "Linkedin", description: "Post updates, manage company page", configFields: [{ key: "accessToken", label: "Access Token", type: "password", required: true }], applicableRoles: ["CMO", "MARKETING_MANAGER", "SOCIAL_MEDIA_MANAGER", "CONTENT_WRITER", "MARKETING_SPECIALIST"] },
  // Analytics
  { id: "google-analytics", name: "Google Analytics", category: "analytics", icon: "BarChart3", description: "Track website metrics", configFields: [{ key: "propertyId", label: "Property ID", type: "text", required: true }, { key: "credentials", label: "Service Account JSON", type: "password", required: true }], applicableRoles: ["CMO", "MARKETING_MANAGER", "SEO_SPECIALIST", "DATA_ANALYST", "MARKETING_SPECIALIST"] },
  { id: "mixpanel", name: "Mixpanel", category: "analytics", icon: "PieChart", description: "Product analytics", configFields: [{ key: "token", label: "Project Token", type: "password", required: true }], applicableRoles: ["CEO", "COO", "DATA_ANALYST", "MARKETING_MANAGER"] },
  // Storage
  { id: "notion", name: "Notion", category: "storage", icon: "FileText", description: "Knowledge base and docs", configFields: [{ key: "token", label: "Integration Token", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "google-drive", name: "Google Drive", category: "storage", icon: "HardDrive", description: "File storage and sharing", configFields: [{ key: "credentials", label: "OAuth Credentials", type: "password", required: true }], applicableRoles: ["ALL"] },
  // AI/ML
  { id: "openai", name: "OpenAI", category: "ai_ml", icon: "Brain", description: "GPT models, DALL-E, Whisper", configFields: [{ key: "apiKey", label: "API Key", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "anthropic", name: "Anthropic", category: "ai_ml", icon: "Sparkles", description: "Claude models", configFields: [{ key: "apiKey", label: "API Key", type: "password", required: true }], applicableRoles: ["ALL"] },
  { id: "google-ai", name: "Google AI", category: "ai_ml", icon: "Zap", description: "Gemini models", configFields: [{ key: "apiKey", label: "API Key", type: "password", required: true }], applicableRoles: ["ALL"] },
];