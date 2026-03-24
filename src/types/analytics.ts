export type DashboardMetrics = {
  totalAgents: number;
  activeAgents: number;
  idleAgents: number;
  errorAgents: number;
  totalTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  totalMessages: number;
  totalCostUsd: number;
  avgResponseTime: number;
  systemUptime: number;
};

export type CostBreakdown = {
  provider: string;
  model: string;
  cost: number;
  tokenUsage: number;
  requestCount: number;
};

export type PerformanceMetric = {
  date: string;
  tasksCompleted: number;
  avgResponseTime: number;
  errorRate: number;
  tokenUsage: number;
};

export type AgentLeaderboardEntry = {
  agentId: string;
  agentName: string;
  role: string;
  tasksCompleted: number;
  avgResponseTime: number;
  errorRate: number;
  costUsd: number;
};
