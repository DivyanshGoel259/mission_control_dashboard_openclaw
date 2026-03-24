"use client";

import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { AgentStatusOverview } from "@/components/dashboard/agent-status-overview";
import { ActiveTasksWidget } from "@/components/dashboard/active-tasks-widget";
import { CostTrackerWidget } from "@/components/dashboard/cost-tracker-widget";
import { RecentCommsWidget } from "@/components/dashboard/recent-comms-widget";
import { SystemHealthWidget } from "@/components/dashboard/system-health-widget";
import { QuickCommandWidget } from "@/components/dashboard/quick-command-widget";
import { MissionControlGrid } from "@/components/dashboard/mission-control-grid";

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Mission Control"
        description="Real-time overview of your AI agent army"
      />
      <MissionControlGrid
        spans={[
          "xl:col-span-2",   // Agent Status — wide
          "",                 // System Health
          "",                 // Active Tasks
          "",                 // Cost Tracker
          "",                 // Recent Comms
          "xl:col-span-3",   // Quick Command — full width
        ]}
      >
        <AgentStatusOverview />
        <SystemHealthWidget />
        <ActiveTasksWidget />
        <CostTrackerWidget />
        <RecentCommsWidget />
        <QuickCommandWidget />
      </MissionControlGrid>
    </div>
  );
}
