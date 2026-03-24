import type { Channel, Message, ChannelType, MessageType } from "@prisma/client";

export type ChannelWithMembers = Channel & {
  members: {
    agent: { id: string; name: string; avatar: string | null; status: string };
    role: string;
  }[];
  _count: { messages: number; members: number };
  lastMessage?: { content: string; createdAt: Date; sender: { name: string } } | null;
};

export type MessageWithSender = Message & {
  sender: { id: string; name: string; avatar: string | null; role: string };
};

export type CreateChannelInput = {
  name: string;
  description?: string;
  type?: ChannelType;
  memberIds: string[];
};

export type SendMessageInput = {
  content: string;
  channelId: string;
  senderId: string;
  type?: MessageType;
  replyToId?: string;
};

export { ChannelType, MessageType };
