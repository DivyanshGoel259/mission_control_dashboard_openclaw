import type { Agent, AgentModelConfig, AgentRole, HierarchyLevel, AgentStatus, ModelCapability, ModelProvider } from "@prisma/client";

export type AgentWithRelations = Agent & {
  parentAgent?: Agent | null;
  childAgents?: Agent[];
  team?: { id: string; name: string; color: string } | null;
  modelConfigs?: AgentModelConfig[];
  _count?: {
    childAgents: number;
    assignedTasks: number;
    sentMessages: number;
  };
};

export type AgentCardData = Pick<Agent, "id" | "name" | "slug" | "avatar" | "role" | "hierarchyLevel" | "status" | "lastActiveAt"> & {
  team?: { name: string; color: string } | null;
  _count?: { assignedTasks: number; childAgents: number };
};

export type CreateAgentInput = {
  name: string;
  description?: string;
  role: AgentRole;
  hierarchyLevel: HierarchyLevel;
  parentAgentId?: string;
  teamId?: string;
  systemPrompt?: string;
  capabilities?: string[];
  modelConfigs?: {
    capability: ModelCapability;
    provider: ModelProvider;
    modelId: string;
    temperature?: number;
    maxTokens?: number;
  }[];
};

export type UpdateAgentInput = Partial<CreateAgentInput> & { id: string };

export type AgentFilters = {
  search?: string;
  status?: AgentStatus[];
  role?: AgentRole[];
  hierarchyLevel?: HierarchyLevel[];
  teamId?: string;
};

export { AgentRole, HierarchyLevel, AgentStatus, ModelCapability, ModelProvider };
