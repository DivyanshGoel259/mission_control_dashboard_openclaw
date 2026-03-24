"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Send, Bot } from "lucide-react";

const lastResponse = {
  command: "/agents status --all",
  response:
    "All 12 active agents operating within normal parameters. Scout-7 flagged high memory usage (82%). Outreach-2 approaching rate limit on email API (450/500).",
  timestamp: "2 minutes ago",
};

export function QuickCommandWidget() {
  const [command, setCommand] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSend = () => {
    if (!command.trim()) return;
    setIsSending(true);
    // Simulate send
    setTimeout(() => {
      setIsSending(false);
      setCommand("");
    }, 800);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-sm h-full">
      <div className="mb-4 flex items-center gap-2">
        <Terminal className="h-4 w-4 text-[var(--muted-foreground)]" />
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          Quick Command
        </h3>
      </div>

      {/* Command input */}
      <div className="relative">
        <textarea
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Send a command to Arjun CEO..."
          rows={2}
          className="w-full resize-none rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2.5 pr-12 font-mono text-xs text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:outline-none focus:ring-1 focus:ring-[var(--ring)]"
        />
        <button
          onClick={handleSend}
          disabled={!command.trim() || isSending}
          className="absolute bottom-2.5 right-2.5 flex h-7 w-7 items-center justify-center rounded-md text-white transition-all gradient-vanna hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Last response */}
      <div className="mt-4">
        <div className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
          <Bot className="h-3 w-3" />
          <span>Last response &middot; {lastResponse.timestamp}</span>
        </div>
        <div className="mt-2 rounded-lg border border-[var(--border)] bg-[var(--background)] p-3">
          <p className="mb-1.5 font-mono text-[10px] text-violet-400">
            {lastResponse.command}
          </p>
          <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
            {lastResponse.response}
          </p>
        </div>
      </div>
    </div>
  );
}
