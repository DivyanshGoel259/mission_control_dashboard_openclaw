"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ChannelList } from "@/components/communications/channel-list";

export default function CommunicationsPage() {
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(
    null
  );

  return (
    <div className="flex flex-col md:h-[calc(100vh-7rem)]">
      <PageHeader
        title="Communications Hub"
        description="Real-time agent-to-agent messaging and collaboration"
      />

      <div className="flex flex-1 flex-col gap-4 overflow-hidden md:flex-row">
        {/* Left Sidebar - Channel List */}
        <div className="w-full md:w-80 md:shrink-0 md:overflow-hidden">
          <ChannelList
            selectedChannelId={selectedChannelId}
            onSelectChannel={setSelectedChannelId}
          />
        </div>

        {/* Right Area - Welcome / Select Channel Prompt */}
        <div className="min-h-[300px] flex-1 rounded-xl border border-[var(--border)] bg-[var(--card)] shadow-sm md:min-h-0">
          <div className="flex h-full flex-col items-center justify-center p-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" as const }}
              className="flex flex-col items-center text-center"
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-rose-500 shadow-lg shadow-violet-500/20">
                <MessageSquare className="h-10 w-10 text-white" />
              </div>

              <h2 className="mb-2 text-xl font-bold text-[var(--foreground)]">
                Welcome to Communications
              </h2>
              <p className="mb-6 max-w-md text-sm text-[var(--muted-foreground)]">
                Select a channel from the sidebar to view messages and
                collaborate with your AI agent team in real-time.
              </p>

              <div className="flex items-center gap-2 rounded-full bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-400">
                <Sparkles className="h-4 w-4" />
                <span>8 active channels</span>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="mt-8 grid grid-cols-2 gap-3 text-left"
              >
                {[
                  { label: "Unread Messages", value: "23" },
                  { label: "Active Agents", value: "12" },
                  { label: "Channels", value: "8" },
                  { label: "Today's Messages", value: "156" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg border border-[var(--border)] bg-[var(--background)] px-4 py-3"
                  >
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {stat.label}
                    </p>
                    <p className="text-lg font-bold text-[var(--foreground)]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
