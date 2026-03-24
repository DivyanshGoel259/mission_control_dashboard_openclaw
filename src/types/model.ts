export type AIModel = {
  id: string;
  provider: string;
  name: string;
  modelId: string;
  capabilities: string[];
  contextWindow: number;
  costPerMToken: { input: number; output: number };
  isAvailable: boolean;
};

export type ModelUsageStat = {
  provider: string;
  modelId: string;
  totalTokens: number;
  totalCost: number;
  requestCount: number;
  avgLatencyMs: number;
};
