import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const TEAMS = [
  { name: "Executive", slug: "executive", color: "#7c3aed", description: "C-Suite leadership team" },
  { name: "Engineering", slug: "engineering", color: "#3b82f6", description: "Product development, infrastructure, and security" },
  { name: "Marketing", slug: "marketing", color: "#f43f5e", description: "Growth, content, brand, and community" },
  { name: "Operations", slug: "operations", color: "#10b981", description: "Data analytics and operational efficiency" },
];

const AGENTS = [
  // C-Suite
  { openclawId: "ceo-vanna-prime", name: "Arjun CEO", slug: "arjun-ceo", role: "CEO", level: "C_SUITE", team: "executive", desc: "Chief Executive Officer - Strategic nucleus of Vanna Protocol" },
  { openclawId: "cto-cipher-core", name: "Vikram CTO", slug: "vikram-cto", role: "CTO", level: "C_SUITE", team: "executive", desc: "Chief Technology Officer - Technical architect and conscience", parent: "ceo-vanna-prime" },
  { openclawId: "cmo-echo-bloom", name: "Priya CMO", slug: "priya-cmo", role: "CMO", level: "C_SUITE", team: "executive", desc: "Chief Marketing Officer - Narrative engine and growth architect", parent: "ceo-vanna-prime" },
  { openclawId: "coo-atlas-forge", name: "Karan COO", slug: "karan-coo", role: "COO", level: "C_SUITE", team: "executive", desc: "Chief Operating Officer - Operational spine", parent: "ceo-vanna-prime" },
  // Managers
  { openclawId: "em-bolt-runner", name: "Rahul Eng Manager", slug: "rahul-eng-mgr", role: "ENGINEERING_MANAGER", level: "MANAGER", team: "engineering", desc: "Engineering Manager coordinating sprints and delivery", parent: "cto-cipher-core" },
  { openclawId: "mm-coral-reach", name: "Neha Mkt Manager", slug: "neha-mkt-mgr", role: "MARKETING_MANAGER", level: "MANAGER", team: "marketing", desc: "Marketing Manager running campaigns and team workflows", parent: "cmo-echo-bloom" },
  { openclawId: "om-delta-sync", name: "Suresh Ops Manager", slug: "suresh-ops-mgr", role: "OPERATIONS_MANAGER", level: "MANAGER", team: "operations", desc: "Operations Manager handling resource scheduling and analytics", parent: "coo-atlas-forge" },
  // Engineering ICs
  { openclawId: "se-helix-prime", name: "Amit Sr Engineer", slug: "amit-sr-eng", role: "SENIOR_ENGINEER", level: "SENIOR_IC", team: "engineering", desc: "Senior Engineer - Architecture and distributed systems", parent: "em-bolt-runner" },
  { openclawId: "fe-pixel-sage", name: "Dev Frontend Dev", slug: "dev-frontend", role: "FRONTEND_ENGINEER", level: "IC", team: "engineering", desc: "Frontend Engineer - React, Next.js, UI/UX", parent: "em-bolt-runner" },
  { openclawId: "be-flux-node", name: "Ravi Backend Dev", slug: "ravi-backend", role: "BACKEND_ENGINEER", level: "IC", team: "engineering", desc: "Backend Engineer - APIs, databases, blockchain", parent: "em-bolt-runner" },
  { openclawId: "sca-sentinel-lock", name: "Harsh SC Auditor", slug: "harsh-sc-auditor", role: "SMART_CONTRACT_AUDITOR", level: "IC", team: "engineering", desc: "Smart Contract Auditor - Solidity security review", parent: "em-bolt-runner" },
  { openclawId: "qa-probe-alpha", name: "Pooja QA", slug: "pooja-qa", role: "QA_ENGINEER", level: "IC", team: "engineering", desc: "QA Engineer - Test automation and release quality", parent: "em-bolt-runner" },
  { openclawId: "devops-cloud-drift", name: "Tarun DevOps", slug: "tarun-devops", role: "DEVOPS_ENGINEER", level: "IC", team: "engineering", desc: "DevOps Engineer - CI/CD, cloud infrastructure", parent: "em-bolt-runner" },
  { openclawId: "sec-aegis-wall", name: "Nikhil Security", slug: "nikhil-security", role: "SECURITY_AUDITOR", level: "IC", team: "engineering", desc: "Security Engineer - Vulnerability scanning and compliance", parent: "em-bolt-runner" },
  { openclawId: "je-spark-bit", name: "Aarav Jr Dev", slug: "aarav-jr-dev", role: "JUNIOR_ENGINEER", level: "JUNIOR_IC", team: "engineering", desc: "Junior Engineer - Learning and contributing", parent: "em-bolt-runner" },
  // Marketing ICs
  { openclawId: "cw-quill-storm", name: "Simran Content Writer", slug: "simran-content", role: "CONTENT_WRITER", level: "IC", team: "marketing", desc: "Content Writer - Articles, docs, marketing copy", parent: "mm-coral-reach" },
  { openclawId: "cm-hive-link", name: "Ananya Community Mgr", slug: "ananya-community", role: "COMMUNITY_MANAGER", level: "IC", team: "marketing", desc: "Community Manager - Discord, Twitter, forums", parent: "mm-coral-reach" },
  { openclawId: "ms-beacon-ray", name: "Ishaan Mkt Specialist", slug: "ishaan-mkt-spec", role: "MARKETING_SPECIALIST", level: "IC", team: "marketing", desc: "Marketing Specialist - Campaigns and funnel optimization", parent: "mm-coral-reach" },
  { openclawId: "smm-viral-pulse", name: "Anisha SMM", slug: "anisha-smm", role: "SOCIAL_MEDIA_MANAGER", level: "IC", team: "marketing", desc: "Social Media Manager - Scheduling and engagement", parent: "mm-coral-reach" },
  { openclawId: "seo-index-crawl", name: "Rajat SEO", slug: "rajat-seo", role: "SEO_SPECIALIST", level: "IC", team: "marketing", desc: "SEO Specialist - Search rankings and keyword strategy", parent: "mm-coral-reach" },
  // Operations ICs
  { openclawId: "da-metric-core", name: "Shreya Data Analyst", slug: "shreya-data", role: "DATA_ANALYST", level: "IC", team: "operations", desc: "Data Analyst - Reports and protocol metrics", parent: "om-delta-sync" },
];

async function main() {
  console.log("Seeding database...");

  // Create teams
  const teamMap: Record<string, string> = {};
  for (const t of TEAMS) {
    const team = await prisma.team.upsert({ where: { slug: t.slug }, update: t, create: t });
    teamMap[t.slug] = team.id;
  }
  console.log("Teams created:", Object.keys(teamMap).length);

  // Create agents (two passes: first without parent, then update parents)
  const agentMap: Record<string, string> = {};
  for (const a of AGENTS) {
    const agent = await prisma.agent.upsert({
      where: { slug: a.slug },
      update: { name: a.name, role: a.role as any, hierarchyLevel: a.level as any, description: a.desc, teamId: teamMap[a.team], openclawId: a.openclawId, status: "ACTIVE", isActive: true },
      create: { openclawId: a.openclawId, name: a.name, slug: a.slug, role: a.role as any, hierarchyLevel: a.level as any, description: a.desc, teamId: teamMap[a.team], status: "ACTIVE", isActive: true },
    });
    agentMap[a.openclawId] = agent.id;
  }
  console.log("Agents created:", Object.keys(agentMap).length);

  // Set parent relationships
  for (const a of AGENTS) {
    if (a.parent && agentMap[a.parent]) {
      await prisma.agent.update({ where: { id: agentMap[a.openclawId] }, data: { parentAgentId: agentMap[a.parent] } });
    }
  }
  console.log("Parent relationships set");

  // Create default channels
  const channels = [
    { name: "General", slug: "general", type: "GROUP" as const, description: "All-hands channel" },
    { name: "Engineering", slug: "engineering-chat", type: "TEAM" as const, description: "Engineering team discussions" },
    { name: "Marketing", slug: "marketing-chat", type: "TEAM" as const, description: "Marketing team discussions" },
    { name: "Alerts", slug: "alerts", type: "BROADCAST" as const, description: "System alerts and notifications" },
  ];
  for (const ch of channels) {
    await prisma.channel.upsert({ where: { slug: ch.slug }, update: ch, create: ch });
  }
  console.log("Channels created");

  console.log("Seed complete!");
}

main().catch(console.error).finally(() => prisma.$disconnect());