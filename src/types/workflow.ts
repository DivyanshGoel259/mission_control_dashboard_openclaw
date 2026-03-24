import type { Workflow, WorkflowStep, WorkflowStatus, WorkflowStepStatus } from "@prisma/client";

export type WorkflowWithSteps = Workflow & {
  steps: (WorkflowStep & {
    agent: { id: string; name: string; avatar: string | null; role: string };
  })[];
  tasks?: { id: string; title: string; status: string }[];
  _count?: { steps: number; tasks: number };
};

export { WorkflowStatus, WorkflowStepStatus };
