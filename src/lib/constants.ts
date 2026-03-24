export const APP_NAME = "Vanna Mission Control";
export const APP_DESCRIPTION = "AI Agent Army Management Dashboard";

export const AGENT_STATUS_COLORS = {
  ACTIVE: "bg-emerald-500",
  IDLE: "bg-amber-500",
  BUSY: "bg-blue-500",
  ERROR: "bg-red-500",
  OFFLINE: "bg-gray-500",
  MAINTENANCE: "bg-purple-500",
} as const;

export const PRIORITY_COLORS = {
  CRITICAL: "bg-red-500 text-white",
  HIGH: "bg-orange-500 text-white",
  MEDIUM: "bg-yellow-500 text-black",
  LOW: "bg-gray-400 text-white",
} as const;

export const TASK_STATUS_COLORS = {
  PENDING: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  IN_PROGRESS:
    "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
  IN_REVIEW:
    "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  BLOCKED: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
  COMPLETED:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
  CANCELLED:
    "bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-500",
} as const;

export const MODEL_PROVIDER_LOGOS = {
  ANTHROPIC: "/images/providers/anthropic.svg",
  OPENAI: "/images/providers/openai.svg",
  GOOGLE: "/images/providers/google.svg",
  META: "/images/providers/meta.svg",
  CUSTOM: "/images/providers/custom.svg",
} as const;

export const HIERARCHY_LEVEL_ORDER = {
  C_SUITE: 0,
  VP: 1,
  DIRECTOR: 2,
  MANAGER: 3,
  SENIOR_IC: 4,
  IC: 5,
  JUNIOR_IC: 6,
} as const;
