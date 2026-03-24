"use client";

import { motion } from "framer-motion";
import { AppSidebar } from "@/components/layout/app-sidebar";
import { TopBar } from "@/components/layout/top-bar";
import { CommandPalette } from "@/components/layout/command-palette";
import { AppearanceSync } from "@/components/layout/appearance-sync";
import { useUIStore } from "@/stores/ui-store";
import { useIsMobile } from "@/hooks/use-is-mobile";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { sidebarCollapsed, sidebarPosition } = useUIStore();
  const isMobile = useIsMobile();
  const sidebarWidth = sidebarCollapsed ? 68 : 280;
  const isRight = sidebarPosition === "right";

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <AppearanceSync />
      <AppSidebar />
      <CommandPalette />
      <div className="flex flex-col">
        <TopBar />
        <motion.main
          initial={false}
          animate={{
            marginLeft: !isMobile && !isRight ? sidebarWidth : 0,
            marginRight: !isMobile && isRight ? sidebarWidth : 0,
          }}
          transition={{ duration: 0.2, ease: "easeInOut" as const }}
          className="flex-1 p-4 sm:p-6"
        >
          {children}
        </motion.main>
      </div>
    </div>
  );
}
