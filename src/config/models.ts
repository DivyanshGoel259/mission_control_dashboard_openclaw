import type { AIModel } from "@/types/model";

export const AVAILABLE_MODELS: AIModel[] = [
  {
    id: "claude-opus-4",
    provider: "ANTHROPIC",
    name: "Claude Opus 4",
    modelId: "claude-opus-4-6",
    capabilities: ["REASONING", "CODING", "WRITING", "ANALYSIS", "PLANNING"],
    contextWindow: 200000,
    costPerMToken: { input: 15, output: 75 },
    isAvailable: true,
  },
  {
    id: "claude-sonnet-4",
    provider: "ANTHROPIC",
    name: "Claude Sonnet 4",
    modelId: "claude-sonnet-4-6",
    capabilities: ["REASONING", "CODING", "WRITING", "CONVERSATION"],
    contextWindow: 200000,
    costPerMToken: { input: 3, output: 15 },
    isAvailable: true,
  },
  {
    id: "claude-haiku-4",
    provider: "ANTHROPIC",
    name: "Claude Haiku 4.5",
    modelId: "claude-haiku-4-5-20251001",
    capabilities: ["CONVERSATION", "WRITING", "ANALYSIS"],
    contextWindow: 200000,
    costPerMToken: { input: 0.8, output: 4 },
    isAvailable: true,
  },
  {
    id: "gpt-4.1",
    provider: "OPENAI",
    name: "GPT-4.1",
    modelId: "gpt-4.1",
    capabilities: ["REASONING", "CODING", "WRITING", "ANALYSIS"],
    contextWindow: 1047576,
    costPerMToken: { input: 2, output: 8 },
    isAvailable: true,
  },
  {
    id: "o3",
    provider: "OPENAI",
    name: "o3",
    modelId: "o3",
    capabilities: ["REASONING", "CODING", "ANALYSIS", "PLANNING"],
    contextWindow: 200000,
    costPerMToken: { input: 2, output: 8 },
    isAvailable: true,
  },
  {
    id: "codex-mini",
    provider: "OPENAI",
    name: "Codex Mini",
    modelId: "codex-mini-latest",
    capabilities: ["CODING", "REVIEW"],
    contextWindow: 200000,
    costPerMToken: { input: 1.5, output: 6 },
    isAvailable: true,
  },
  {
    id: "gemini-2.5-pro",
    provider: "GOOGLE",
    name: "Gemini 2.5 Pro",
    modelId: "gemini-2.5-pro",
    capabilities: ["REASONING", "CODING", "WRITING", "CREATIVE"],
    contextWindow: 1048576,
    costPerMToken: { input: 1.25, output: 10 },
    isAvailable: true,
  },
  {
    id: "gemini-2.5-flash",
    provider: "GOOGLE",
    name: "Gemini 2.5 Flash",
    modelId: "gemini-2.5-flash-preview-05-20",
    capabilities: ["CONVERSATION", "WRITING", "ANALYSIS"],
    contextWindow: 1048576,
    costPerMToken: { input: 0.15, output: 0.6 },
    isAvailable: true,
  },
];

export function getModelsByProvider(provider: string) {
  return AVAILABLE_MODELS.filter((m) => m.provider === provider);
}

export function getModelsByCapability(capability: string) {
  return AVAILABLE_MODELS.filter((m) => m.capabilities.includes(capability));
}
