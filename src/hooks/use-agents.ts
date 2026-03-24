"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export interface AgentData {
  id: string;
  openclawId: string;
  name: string;
  slug: string;
  role: string;
  hierarchyLevel: string;
  status: string;
  department: string;
  teamName: string;
  teamColor: string;
  model: string;
  skillCount: number;
  subagentCount: number;
  taskCount: number;
  childCount: number;
  lastActiveAt: string;
  modelConfigs: Array<{ provider: string; modelId: string; capability: string }>;
}

export function useAgents(filters?: { department?: string; status?: string; search?: string }) {
  return useQuery({
    queryKey: ["agents", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.department) params.set("department", filters.department);
      if (filters?.status) params.set("status", filters.status);
      if (filters?.search) params.set("search", filters.search);
      const res = await fetch("/api/agents?" + params.toString());
      if (!res.ok) throw new Error("Failed to fetch agents");
      return res.json() as Promise<{ agents: AgentData[]; pagination: { total: number } }>;
    },
    refetchInterval: 30000, // refresh every 30s
  });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: ["agent", id],
    queryFn: async () => {
      const res = await fetch("/api/agents/" + id);
      if (!res.ok) throw new Error("Agent not found");
      return res.json();
    },
    enabled: !!id,
    staleTime: 0,
    refetchInterval: 30000,
    refetchOnMount: true,
  });
}

export function useModels() {
  return useQuery({
    queryKey: ["models"],
    queryFn: async () => {
      const res = await fetch("/api/models");
      if (!res.ok) throw new Error("Failed to fetch models");
      return res.json();
    },
  });
}

export function useUpdateAgentModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ agentId, model }: { agentId: string; model: string }) => {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update-agent-model", agentId, model }),
      });
      if (!res.ok) throw new Error("Failed to update model");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["agents"] });
      qc.invalidateQueries({ queryKey: ["models"] });
    },
  });
}

export function useAddModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ provider, model }: { provider: string; model: { id: string; name: string; contextWindow?: number } }) => {
      const res = await fetch("/api/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "add-model", provider, model }),
      });
      if (!res.ok) throw new Error("Failed to add model");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["models"] }),
  });
}

export function useTeams() {
  return useQuery({
    queryKey: ["teams"],
    queryFn: async () => {
      const res = await fetch("/api/teams");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
}

export function useTasks(filters?: { status?: string; assigneeId?: string }) {
  return useQuery({
    queryKey: ["tasks", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.status) params.set("status", filters.status);
      if (filters?.assigneeId) params.set("assigneeId", filters.assigneeId);
      const res = await fetch("/api/tasks?" + params.toString());
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    refetchInterval: 30000,
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (task: { title: string; description?: string; priority?: string; assigneeId?: string; dueAt?: string }) => {
      const res = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(task) });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
}

export function useWorkflows() {
  return useQuery({
    queryKey: ["workflows"],
    queryFn: async () => {
      const res = await fetch("/api/workflows");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
}

export function useCreateWorkflow() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (workflow: { name: string; description?: string; steps: Array<{ agentId: string; action: string }> }) => {
      const res = await fetch("/api/workflows", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(workflow) });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["workflows"] }),
  });
}

export function useAnalytics() {
  return useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await fetch("/api/analytics");
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    refetchInterval: 60000,
  });
}

export function useLogs(filters?: { agent?: string; level?: string }) {
  return useQuery({
    queryKey: ["logs", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.agent) params.set("agent", filters.agent);
      if (filters?.level) params.set("level", filters.level);
      const res = await fetch("/api/logs?" + params.toString());
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
    refetchInterval: 15000,
  });
}