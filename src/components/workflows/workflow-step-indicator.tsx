"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type StepStatus = "completed" | "active" | "pending";

export interface WorkflowStep {
  name: string;
  status: StepStatus;
}

interface WorkflowStepIndicatorProps {
  steps: WorkflowStep[];
  compact?: boolean;
}

const statusColors: Record<StepStatus, string> = {
  completed: "bg-emerald-500",
  active: "bg-blue-500",
  pending: "bg-gray-500/40",
};

const statusRingColors: Record<StepStatus, string> = {
  completed: "ring-emerald-500/30",
  active: "ring-blue-500/30",
  pending: "ring-gray-500/10",
};

const lineColors: Record<StepStatus, string> = {
  completed: "bg-emerald-500/60",
  active: "bg-blue-500/40",
  pending: "bg-gray-500/20",
};

export function WorkflowStepIndicator({
  steps,
  compact = false,
}: WorkflowStepIndicatorProps) {
  if (compact) {
    return (
      <div className="flex items-center gap-1">
        {steps.map((step, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: i * 0.05, duration: 0.2 }}
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              statusColors[step.status]
            )}
            title={`${step.name} (${step.status})`}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-0">
      {steps.map((step, i) => (
        <div key={i} className="flex items-center">
          <div className="flex flex-col items-center gap-1.5">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.08, duration: 0.25, type: "spring" }}
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full ring-2",
                statusColors[step.status],
                statusRingColors[step.status]
              )}
            >
              {step.status === "completed" ? (
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M2 5L4.5 7.5L8 3"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : step.status === "active" ? (
                <motion.div
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="h-2 w-2 rounded-full bg-white"
                />
              ) : (
                <div className="h-1.5 w-1.5 rounded-full bg-gray-400" />
              )}
            </motion.div>
            <span
              className={cn(
                "max-w-[64px] truncate text-[10px] leading-tight",
                step.status === "completed"
                  ? "text-emerald-400"
                  : step.status === "active"
                    ? "text-blue-400"
                    : "text-[var(--muted-foreground)]"
              )}
            >
              {step.name}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div
              className={cn(
                "mx-0.5 mt-[-18px] h-[2px] w-4",
                lineColors[steps[i + 1].status === "pending" ? "pending" : step.status]
              )}
            />
          )}
        </div>
      ))}
    </div>
  );
}
