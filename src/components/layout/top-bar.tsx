"use client";

import { Bell, Search, Moon, Sun, Command, User, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { useNotificationStore } from "@/stores/notification-store";
import { useCommandStore } from "@/stores/command-store";
import { useUIStore } from "@/stores/ui-store";
import { useIsMobile } from "@/hooks/use-is-mobile";

export function TopBar() {
  const { theme, setTheme } = useTheme();
  const { unreadCount } = useNotificationStore();
  const { setOpen: setCommandOpen } = useCommandStore();
  const { sidebarCollapsed, sidebarPosition, toggleMobileSidebar } = useUIStore();
  const isMobile = useIsMobile();

  const sidebarWidth = sidebarCollapsed ? 68 : 280;
  const isRight = sidebarPosition === "right";

  return (
    <motion.header
      initial={false}
      animate={{
        marginLeft: !isMobile && !isRight ? sidebarWidth : 0,
        marginRight: !isMobile && isRight ? sidebarWidth : 0,
      }}
      transition={{ duration: 0.2, ease: "easeInOut" as const }}
      className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl px-4 sm:px-6 gap-3"
    >
      {/* Hamburger — mobile only */}
      <button
        onClick={toggleMobileSidebar}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors md:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Search */}
      <button
        onClick={() => setCommandOpen(true)}
        className="flex flex-1 items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--muted)] px-3 py-2 text-sm text-[var(--muted-foreground)] transition-colors hover:border-[var(--primary)] hover:text-[var(--foreground)] max-w-md"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline truncate">Search agents, tasks, channels...</span>
        <span className="sm:hidden">Search...</span>
        <kbd className="ml-auto hidden rounded border border-[var(--border)] bg-[var(--background)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--muted-foreground)] lg:inline-flex items-center gap-1">
          <Command className="inline h-3 w-3" /> K
        </kbd>
      </button>

      {/* Right Actions */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </button>

        {/* Notifications */}
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[9px] font-bold text-white"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
        </button>

        {/* User Menu */}
        <button className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-vanna-500 to-rose-500 text-white">
          <User className="h-4 w-4" />
        </button>
      </div>
    </motion.header>
  );
}
