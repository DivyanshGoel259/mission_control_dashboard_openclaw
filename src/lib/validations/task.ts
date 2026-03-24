import { z } from "zod";

export const createTaskSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(200),
  description: z.string().max(5000).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]).default("MEDIUM"),
  type: z.enum(["GENERAL", "DEVELOPMENT", "MARKETING", "OPERATIONS", "SECURITY_AUDIT", "CODE_REVIEW", "CONTENT", "RESEARCH", "DEPLOYMENT"]).default("GENERAL"),
  assigneeId: z.string().optional(),
  parentTaskId: z.string().optional(),
  dueAt: z.string().optional(),
  estimatedMinutes: z.number().positive().optional(),
  tags: z.array(z.string()).optional(),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
