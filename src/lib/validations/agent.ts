import { z } from "zod";

export const createAgentSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  description: z.string().max(1000).optional(),
  role: z.enum([
    "CEO", "CTO", "CMO", "COO",
    "VP_ENGINEERING", "VP_MARKETING", "VP_OPERATIONS",
    "ENGINEERING_DIRECTOR", "MARKETING_DIRECTOR", "OPERATIONS_DIRECTOR",
    "ENGINEERING_MANAGER", "MARKETING_MANAGER", "OPERATIONS_MANAGER",
    "SENIOR_ENGINEER", "FRONTEND_ENGINEER", "BACKEND_ENGINEER",
    "SMART_CONTRACT_AUDITOR", "QA_ENGINEER", "DEVOPS_ENGINEER", "JUNIOR_ENGINEER",
    "CONTENT_WRITER", "COMMUNITY_MANAGER", "MARKETING_SPECIALIST",
    "SOCIAL_MEDIA_MANAGER", "SEO_SPECIALIST", "DATA_ANALYST", "SECURITY_AUDITOR",
  ]),
  hierarchyLevel: z.enum(["C_SUITE", "VP", "DIRECTOR", "MANAGER", "SENIOR_IC", "IC", "JUNIOR_IC"]),
  parentAgentId: z.string().optional(),
  teamId: z.string().optional(),
  systemPrompt: z.string().max(5000).optional(),
  capabilities: z.array(z.string()).optional(),
});

export const updateAgentSchema = createAgentSchema.partial().extend({
  id: z.string(),
});

export type CreateAgentFormValues = z.infer<typeof createAgentSchema>;
export type UpdateAgentFormValues = z.infer<typeof updateAgentSchema>;
