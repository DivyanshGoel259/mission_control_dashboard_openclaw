"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Plus, Hash, AtSign } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Channel {
  id: string;
  name: string;
  type: "GROUP" | "DIRECT";
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
}

const MOCK_CHANNELS: Channel[] = [
  {
    id: "general",
    name: "general",
    type: "GROUP",
    lastMessage: "System health check passed. All agents operational.",
    lastMessageTime: "2m ago",
    unreadCount: 5,
  },
  {
    id: "engineering",
    name: "engineering",
    type: "GROUP",
    lastMessage: "PR #247 merged. Deploying auth service v2.3.1...",
    lastMessageTime: "8m ago",
    unreadCount: 12,
  },
  {
    id: "marketing",
    name: "marketing",
    type: "GROUP",
    lastMessage: "Campaign metrics for Q1 are looking strong. CTR up 23%.",
    lastMessageTime: "15m ago",
    unreadCount: 3,
  },
  {
    id: "operations",
    name: "operations",
    type: "GROUP",
    lastMessage: "Scaling cluster-east to handle increased load.",
    lastMessageTime: "32m ago",
    unreadCount: 0,
  },
  {
    id: "security-audits",
    name: "security-audits",
    type: "GROUP",
    lastMessage: "Vulnerability scan complete. 0 critical, 2 medium found.",
    lastMessageTime: "1h ago",
    unreadCount: 1,
  },
  {
    id: "deployments",
    name: "deployments",
    type: "GROUP",
    lastMessage: "v3.4.0 deployed to production. Rolling update in progress.",
    lastMessageTime: "2h ago",
    unreadCount: 0,
  },
  {
    id: "ceo-cto",
    name: "CEO \u2194 CTO",
    type: "DIRECT",
    lastMessage: "Strategic roadmap update: prioritizing agent autonomy.",
    lastMessageTime: "45m ago",
    unreadCount: 2,
  },
  {
    id: "cto-vp-eng",
    name: "CTO \u2194 VP Eng",
    type: "DIRECT",
    lastMessage: "Architecture review for the new pipeline scheduled for 3pm.",
    lastMessageTime: "3h ago",
    unreadCount: 0,
  },
];

interface ChannelListProps {
  selectedChannelId: string | null;
  onSelectChannel: (id: string) => void;
}

export function ChannelList({
  selectedChannelId,
  onSelectChannel,
}: ChannelListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredChannels = MOCK_CHANNELS.filter((channel) =>
    channel.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm">
      {/* Header */}
      <div className="border-b border-[var(--border)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            Channels
          </h3>
          <button className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-rose-500 px-3 py-1.5 text-xs font-medium text-white transition-opacity hover:opacity-90">
            <Plus className="h-3.5 w-3.5" />
            Create Channel
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input
            type="text"
            placeholder="Search channels..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] py-2 pl-9 pr-3 text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
          />
        </div>
      </div>

      {/* Channel List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filteredChannels.map((channel, index) => {
          const isActive = selectedChannelId === channel.id;
          return (
            <motion.div
              key={channel.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04, duration: 0.2 }}
            >
              <Link href={`/communications/channels/${channel.id}`}>
                <button
                  onClick={() => onSelectChannel(channel.id)}
                  className={cn(
                    "mb-0.5 flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                    isActive
                      ? "bg-violet-500/10 text-[var(--foreground)]"
                      : "text-[var(--muted-foreground)] hover:bg-[var(--background)]"
                  )}
                >
                  {/* Icon */}
                  <div
                    className={cn(
                      "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                      isActive
                        ? "bg-violet-500/20 text-violet-400"
                        : "bg-[var(--background)] text-[var(--muted-foreground)]"
                    )}
                  >
                    {channel.type === "GROUP" ? (
                      <Hash className="h-4 w-4" />
                    ) : (
                      <AtSign className="h-4 w-4" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span
                        className={cn(
                          "truncate text-sm font-medium",
                          isActive
                            ? "text-[var(--foreground)]"
                            : "text-[var(--foreground)]"
                        )}
                      >
                        {channel.name}
                      </span>
                      <span className="ml-2 shrink-0 text-[10px] text-[var(--muted-foreground)]">
                        {channel.lastMessageTime}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="mt-0.5 truncate text-xs text-[var(--muted-foreground)]">
                        {channel.lastMessage}
                      </p>
                      {channel.unreadCount > 0 && (
                        <span className="ml-2 flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-violet-600 to-rose-500 px-1.5 text-[10px] font-bold text-white">
                          {channel.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </Link>
            </motion.div>
          );
        })}

        {filteredChannels.length === 0 && (
          <div className="flex flex-col items-center py-8 text-center">
            <Search className="mb-2 h-8 w-8 text-[var(--muted-foreground)]" />
            <p className="text-sm text-[var(--muted-foreground)]">
              No channels found
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
