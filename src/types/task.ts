import type { Task, TaskStatus, TaskPriority, TaskType } from "@prisma/client";

export type TaskWithRelations = Task & {
  assignee?: { id: string; name: string; avatar: string | null; role: string } | null;
  creator?: { id: string; name: string } | null;
  delegator?: { id: string; name: string } | null;
  parentTask?: { id: string; title: string } | null;
  subtasks?: Task[];
  _count?: { subtasks: number };
};

export type CreateTaskInput = {
  title: string;
  description?: string;
  priority?: TaskPriority;
  type?: TaskType;
  assigneeId?: string;
  creatorId?: string;
  parentTaskId?: string;
  dueAt?: string;
  estimatedMinutes?: number;
  tags?: string[];
};

export type TaskFilters = {
  search?: string;
  status?: TaskStatus[];
  priority?: TaskPriority[];
  type?: TaskType[];
  assigneeId?: string;
};

export type KanbanColumn = {
  id: TaskStatus;
  title: string;
  tasks: TaskWithRelations[];
};

export { TaskStatus, TaskPriority, TaskType };
