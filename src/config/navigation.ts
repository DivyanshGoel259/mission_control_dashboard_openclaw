import {
  LayoutDashboard,
  Users,
  GitBranch,
  MessageSquare,
  ListTodo,
  Workflow,
  BarChart3,
  Cpu,
  ScrollText,
  Terminal,
  Settings,
  Network,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  children?: NavItem[];
};

export const mainNavigation: NavItem[] = [
  { title: "Mission Control", href: "/dashboard", icon: LayoutDashboard },
  { title: "Hierarchy", href: "/hierarchy", icon: Network },
  { title: "Agents", href: "/agents", icon: Users },
  { title: "Communications", href: "/communications", icon: MessageSquare },
  { title: "Tasks", href: "/tasks", icon: ListTodo },
  { title: "Workflows", href: "/workflows", icon: Workflow },
  { title: "Analytics", href: "/analytics", icon: BarChart3, children: [
    { title: "Overview", href: "/analytics", icon: BarChart3 },
    { title: "Costs", href: "/analytics/costs", icon: BarChart3 },
    { title: "Performance", href: "/analytics/performance", icon: BarChart3 },
  ]},
  { title: "Models", href: "/models", icon: Cpu },
  { title: "Teams", href: "/teams", icon: GitBranch },
  { title: "Logs", href: "/logs", icon: ScrollText },
  { title: "Command", href: "/command", icon: Terminal },
];

export const bottomNavigation: NavItem[] = [
  { title: "Settings", href: "/settings", icon: Settings },
];
