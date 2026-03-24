import type { AgentRole, HierarchyLevel } from "@prisma/client";

export const ROLE_CONFIG: Record<AgentRole, {
  label: string;
  hierarchyLevel: HierarchyLevel;
  department: string;
  color: string;
  icon: string;
}> = {
  CEO: { label: "Chief Executive Officer", hierarchyLevel: "C_SUITE", department: "Executive", color: "#7c3aed", icon: "Crown" },
  CTO: { label: "Chief Technology Officer", hierarchyLevel: "C_SUITE", department: "Engineering", color: "#3b82f6", icon: "Code" },
  CMO: { label: "Chief Marketing Officer", hierarchyLevel: "C_SUITE", department: "Marketing", color: "#f43f5e", icon: "Megaphone" },
  COO: { label: "Chief Operating Officer", hierarchyLevel: "C_SUITE", department: "Operations", color: "#10b981", icon: "Settings" },
  ENGINEERING_MANAGER: { label: "Engineering Manager", hierarchyLevel: "MANAGER", department: "Engineering", color: "#3b82f6", icon: "Users" },
  MARKETING_MANAGER: { label: "Marketing Manager", hierarchyLevel: "MANAGER", department: "Marketing", color: "#f43f5e", icon: "Users" },
  OPERATIONS_MANAGER: { label: "Operations Manager", hierarchyLevel: "MANAGER", department: "Operations", color: "#10b981", icon: "Users" },
  SENIOR_ENGINEER: { label: "Senior Engineer", hierarchyLevel: "SENIOR_IC", department: "Engineering", color: "#3b82f6", icon: "Code" },
  FRONTEND_ENGINEER: { label: "Frontend Engineer", hierarchyLevel: "IC", department: "Engineering", color: "#8b5cf6", icon: "Layout" },
  BACKEND_ENGINEER: { label: "Backend Engineer", hierarchyLevel: "IC", department: "Engineering", color: "#06b6d4", icon: "Server" },
  SMART_CONTRACT_AUDITOR: { label: "Smart Contract Auditor", hierarchyLevel: "IC", department: "Engineering", color: "#f97316", icon: "Shield" },
  QA_ENGINEER: { label: "QA Engineer", hierarchyLevel: "IC", department: "Engineering", color: "#84cc16", icon: "TestTube" },
  DEVOPS_ENGINEER: { label: "DevOps Engineer", hierarchyLevel: "IC", department: "Engineering", color: "#14b8a6", icon: "Cloud" },
  JUNIOR_ENGINEER: { label: "Junior Engineer", hierarchyLevel: "JUNIOR_IC", department: "Engineering", color: "#a78bfa", icon: "GraduationCap" },
  CONTENT_WRITER: { label: "Content Writer", hierarchyLevel: "IC", department: "Marketing", color: "#ec4899", icon: "FileText" },
  COMMUNITY_MANAGER: { label: "Community Manager", hierarchyLevel: "IC", department: "Marketing", color: "#f43f5e", icon: "Heart" },
  MARKETING_SPECIALIST: { label: "Marketing Specialist", hierarchyLevel: "IC", department: "Marketing", color: "#f43f5e", icon: "Target" },
  SOCIAL_MEDIA_MANAGER: { label: "Social Media Manager", hierarchyLevel: "IC", department: "Marketing", color: "#f43f5e", icon: "Share2" },
  SEO_SPECIALIST: { label: "SEO Specialist", hierarchyLevel: "IC", department: "Marketing", color: "#f43f5e", icon: "Search" },
  DATA_ANALYST: { label: "Data Analyst", hierarchyLevel: "IC", department: "Operations", color: "#10b981", icon: "PieChart" },
  SECURITY_AUDITOR: { label: "Security Auditor", hierarchyLevel: "IC", department: "Engineering", color: "#ef4444", icon: "ShieldAlert" },
};

export const HIERARCHY_LABELS: Record<HierarchyLevel, string> = {
  C_SUITE: "C-Suite",
  MANAGER: "Manager",
  SENIOR_IC: "Senior IC",
  IC: "Individual Contributor",
  JUNIOR_IC: "Junior IC",
};