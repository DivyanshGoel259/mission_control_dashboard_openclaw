import { z } from "zod";

export const sendCommandSchema = z.object({
  input: z.string().min(1, "Command cannot be empty").max(5000),
});

export type SendCommandFormValues = z.infer<typeof sendCommandSchema>;
