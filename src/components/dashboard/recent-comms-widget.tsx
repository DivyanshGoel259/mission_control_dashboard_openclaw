"use client";

import { MessageSquare, Loader2 } from "lucide-react";
import { useLogs } from "@/hooks/use-agents";
import { getInitials } from "@/lib/utils";

const avatarColors = [
  "bg-violet-500","bg-blue-500","bg-emerald-500","bg-amber-500","bg-rose-500","bg-cyan-500",
];
function colorFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return avatarColors[Math.abs(h) % avatarColors.length];
}

export function RecentCommsWidget() {
  const { data, isLoading } = useLogs({ level: "INFO" });
  const logs = (data?.logs || []).slice(0, 5);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-[var(--muted-foreground)]" />
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Recent Activity</h3>
        </div>
        <span className="text-xs text-[var(--muted-foreground)]">Live feed</span>
      </div>
      {isLoading ? (
        <div className="flex items-center justify-center py-8"><Loader2 className="h-5 w-5 animate-spin text-violet-400" /></div>
      ) : logs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <MessageSquare className="mb-2 h-8 w-8 text-[var(--muted-foreground)]" />
          <p className="text-xs text-[var(--muted-foreground)]">No recent activity</p>
          <p className="text-[10px] text-[var(--muted-foreground)] mt-1">Activity will appear here as agents work</p>
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log: { id: string; agentName?: string; agent?: string; message: string; channel?: string; createdAt?: string; timestamp?: string }) => {
            const sender = log.agentName || log.agent || "System";
            const time = log.createdAt || log.timestamp
              ? new Date(log.createdAt || log.timestamp || "").toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
              : "now";
            return (
              <div key={log.id} className="flex gap-3">
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${colorFor(sender)}`}>
                  {getInitials(sender)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--foreground)] truncate">{sender}</span>
                    <span className="shrink-0 text-[10px] text-[var(--muted-foreground)]">{time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--muted-foreground)] line-clamp-2">{log.message}</p>
                  {log.channel && <span className="mt-0.5 text-[10px] text-violet-400">{log.channel}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}