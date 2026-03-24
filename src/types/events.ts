export type SSEEventType =
  | "agent:status"
  | "agent:metric"
  | "task:created"
  | "task:updated"
  | "task:completed"
  | "message:new"
  | "workflow:step"
  | "command:response"
  | "system:alert";

export type SSEEvent<T = unknown> = {
  type: SSEEventType;
  data: T;
  timestamp: string;
};

export type AgentStatusEvent = {
  agentId: string;
  status: string;
  lastActiveAt: string;
};

export type TaskUpdateEvent = {
  taskId: string;
  status: string;
  assigneeId?: string;
};

export type NewMessageEvent = {
  channelId: string;
  messageId: string;
  senderId: string;
  senderName: string;
  content: string;
};
