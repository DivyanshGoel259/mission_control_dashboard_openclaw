"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Network,
  MessageSquare,
  ListTodo,
  Workflow,
  BarChart3,
  Cpu,
  GitBranch,
  ScrollText,
  Terminal,
  Settings,
  ChevronLeft,
  ChevronRight,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import { useIsMobile } from "@/hooks/use-is-mobile";

const navItems = [
  { title: "Mission Control", href: "/dashboard", icon: LayoutDashboard },
  { title: "Hierarchy", href: "/hierarchy", icon: Network },
  { title: "Agents", href: "/agents", icon: Users },
  { title: "Communications", href: "/communications", icon: MessageSquare },
  { title: "Tasks", href: "/tasks", icon: ListTodo },
  { title: "Workflows", href: "/workflows", icon: Workflow },
  { title: "Analytics", href: "/analytics", icon: BarChart3 },
  { title: "Models", href: "/models", icon: Cpu },
  { title: "Teams", href: "/teams", icon: GitBranch },
  { title: "Logs", href: "/logs", icon: ScrollText },
  { title: "Command", href: "/command", icon: Terminal },
];

const bottomItems = [
  { title: "Settings", href: "/settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  const {
    sidebarCollapsed,
    toggleSidebar,
    sidebarPosition,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useUIStore();
  const isMobile = useIsMobile();
  const isRight = sidebarPosition === "right";

  const sidebarWidth = isMobile ? 280 : sidebarCollapsed ? 68 : 280;
  const mobileX = mobileSidebarOpen ? 0 : isRight ? 280 : -280;

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const handleNavClick = () => {
    if (isMobile) setMobileSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile Backdrop */}
      <AnimatePresence>
        {isMobile && mobileSidebarOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{
          width: sidebarWidth,
          x: isMobile ? mobileX : 0,
        }}
        transition={{ duration: 0.2, ease: "easeInOut" }}
        className={cn(
          "fixed top-0 z-40 flex h-screen flex-col bg-[var(--sidebar)]",
          isRight
            ? "right-0 border-l border-[var(--sidebar-border)]"
            : "left-0 border-r border-[var(--sidebar-border)]"
        )}
      >
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-[var(--sidebar-border)] px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gradient-vanna">
            <Zap className="h-5 w-5 text-white" />
          </div>
          <AnimatePresence>
            {(!sidebarCollapsed || isMobile) && (
              <motion.div
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <h1 className="text-sm font-bold gradient-vanna-text">Vanna Protocol</h1>
                <p className="text-[10px] text-[var(--muted-foreground)]">Mission Control</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                  active
                    ? "bg-[var(--sidebar-active)] text-[var(--sidebar-active-foreground)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-active)] hover:text-[var(--sidebar-foreground)]"
                )}
                title={sidebarCollapsed && !isMobile ? item.title : undefined}
              >
                <item.icon
                  className={cn(
                    "h-5 w-5 shrink-0 transition-colors",
                    active
                      ? "text-[var(--primary)]"
                      : "text-[var(--muted-foreground)] group-hover:text-[var(--sidebar-foreground)]"
                  )}
                />
                <AnimatePresence>
                  {(!sidebarCollapsed || isMobile) && (
                    <motion.span
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: "auto" }}
                      exit={{ opacity: 0, width: 0 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.title}
                    </motion.span>
                  )}
                </AnimatePresence>
                {active && (
                  <motion.div
                    layoutId="sidebar-active-indicator"
                    className="absolute left-0 h-8 w-[3px] rounded-r-full bg-[var(--primary)]"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Nav */}
        <div className="border-t border-[var(--sidebar-border)] px-3 py-3">
          {bottomItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={handleNavClick}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-[var(--sidebar-active)] text-[var(--sidebar-active-foreground)]"
                    : "text-[var(--muted-foreground)] hover:bg-[var(--sidebar-active)] hover:text-[var(--sidebar-foreground)]"
                )}
                title={sidebarCollapsed && !isMobile ? item.title : undefined}
              >
                <item.icon className="h-5 w-5 shrink-0" />
                <AnimatePresence>
                  {(!sidebarCollapsed || isMobile) && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="overflow-hidden whitespace-nowrap"
                    >
                      {item.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}

          {/* Collapse Toggle — desktop only */}
          {!isMobile && (
            <button
              onClick={toggleSidebar}
              className="mt-2 flex w-full items-center justify-center rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--sidebar-active)] hover:text-[var(--sidebar-foreground)] transition-colors"
            >
              {sidebarCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>
      </motion.aside>
    </>
  );
}
