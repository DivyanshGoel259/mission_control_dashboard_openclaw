"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Network,
  MessageSquare,
  ListTodo,
  Workflow,
  BarChart3,
  Cpu,
  Terminal,
  Settings,
  ScrollText,
  GitBranch,
  Search,
} from "lucide-react";
import { Command } from "cmdk";
import { motion, AnimatePresence } from "framer-motion";
import { useCommandStore } from "@/stores/command-store";

const pages = [
  { name: "Mission Control", href: "/dashboard", icon: LayoutDashboard },
  { name: "Hierarchy", href: "/hierarchy", icon: Network },
  { name: "Agents", href: "/agents", icon: Users },
  { name: "New Agent", href: "/agents/new", icon: Users },
  { name: "Communications", href: "/communications", icon: MessageSquare },
  { name: "Tasks", href: "/tasks", icon: ListTodo },
  { name: "Workflows", href: "/workflows", icon: Workflow },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Cost Analytics", href: "/analytics/costs", icon: BarChart3 },
  { name: "Performance", href: "/analytics/performance", icon: BarChart3 },
  { name: "Models", href: "/models", icon: Cpu },
  { name: "Teams", href: "/teams", icon: GitBranch },
  { name: "Logs", href: "/logs", icon: ScrollText },
  { name: "Command Center", href: "/command", icon: Terminal },
  { name: "Settings", href: "/settings", icon: Settings },
];

export function CommandPalette() {
  const router = useRouter();
  const { isOpen, setOpen } = useCommandStore();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen(!isOpen);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [isOpen, setOpen]);

  const navigate = (href: string) => {
    router.push(href);
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed left-1/2 top-[20%] z-50 w-full max-w-lg -translate-x-1/2"
          >
            <Command className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--popover)] shadow-2xl">
              <div className="flex items-center gap-2 border-b border-[var(--border)] px-4">
                <Search className="h-4 w-4 text-[var(--muted-foreground)]" />
                <Command.Input
                  placeholder="Search pages, agents, tasks..."
                  className="flex-1 bg-transparent py-3.5 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)]"
                />
              </div>
              <Command.List className="max-h-[300px] overflow-y-auto p-2">
                <Command.Empty className="py-6 text-center text-sm text-[var(--muted-foreground)]">
                  No results found.
                </Command.Empty>
                <Command.Group heading="Pages" className="text-xs font-medium text-[var(--muted-foreground)] px-2 py-1.5">
                  {pages.map((page) => (
                    <Command.Item
                      key={page.href}
                      value={page.name}
                      onSelect={() => navigate(page.href)}
                      className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[var(--popover-foreground)] transition-colors hover:bg-[var(--muted)] data-[selected=true]:bg-[var(--muted)]"
                    >
                      <page.icon className="h-4 w-4 text-[var(--muted-foreground)]" />
                      {page.name}
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
