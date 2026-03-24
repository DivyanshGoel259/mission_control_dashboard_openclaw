import { z } from "zod";

export const sendMessageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty").max(10000),
  channelId: z.string(),
  senderId: z.string(),
  type: z.enum(["TEXT", "SYSTEM", "TASK_UPDATE", "DELEGATION", "ALERT", "CODE", "FILE"]).default("TEXT"),
  replyToId: z.string().optional(),
});

export const createChannelSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  type: z.enum(["GROUP", "DIRECT", "BROADCAST", "TEAM"]).default("GROUP"),
  memberIds: z.array(z.string()).min(1, "At least one member required"),
});

export type SendMessageFormValues = z.infer<typeof sendMessageSchema>;
export type CreateChannelFormValues = z.infer<typeof createChannelSchema>;
