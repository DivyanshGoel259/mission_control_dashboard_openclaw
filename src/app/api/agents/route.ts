import { NextRequest, NextResponse } from "next/server";
import { getAgents, getAgentIdentity, getAgentSkills, getSubagentAllowlist } from "@/lib/openclaw-client";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    // Get real agents from OpenClaw config
    const openclawAgents = getAgents();

    // Also get DB agents for task counts etc
    const dbAgents = await prisma.agent.findMany({
      include: {
        team: { select: { id: true, name: true, color: true } },
        _count: { select: { assignedTasks: true, childAgents: true } },
        modelConfigs: { select: { provider: true, modelId: true, capability: true } },
      },
    }).catch(() => []);

    const dbMap = new Map(dbAgents.map((a) => [a.openclawId || a.slug, a]));

    const agents = openclawAgents.map((oc) => {
      const identity = getAgentIdentity(oc.id);
      const skills = getAgentSkills(oc.id);
      const subagents = getSubagentAllowlist(oc.id);
      const db = dbMap.get(oc.id);

      const roleMap: Record<string, string> = {
        "ceo-vanna-prime": "CEO", "cto-cipher-core": "CTO", "cmo-echo-bloom": "CMO", "coo-atlas-forge": "COO",
        "em-bolt-runner": "ENGINEERING_MANAGER", "mm-coral-reach": "MARKETING_MANAGER", "om-delta-sync": "OPERATIONS_MANAGER",
        "se-helix-prime": "SENIOR_ENGINEER", "fe-pixel-sage": "FRONTEND_ENGINEER", "be-flux-node": "BACKEND_ENGINEER",
        "sca-sentinel-lock": "SMART_CONTRACT_AUDITOR", "qa-probe-alpha": "QA_ENGINEER", "devops-cloud-drift": "DEVOPS_ENGINEER",
        "sec-aegis-wall": "SECURITY_AUDITOR", "je-spark-bit": "JUNIOR_ENGINEER",
        "cw-quill-storm": "CONTENT_WRITER", "cm-hive-link": "COMMUNITY_MANAGER", "ms-beacon-ray": "MARKETING_SPECIALIST",
        "smm-viral-pulse": "SOCIAL_MEDIA_MANAGER", "seo-index-crawl": "SEO_SPECIALIST", "da-metric-core": "DATA_ANALYST",
      };

      const deptMap: Record<string, string> = {
        "CEO": "Executive", "CTO": "Engineering", "CMO": "Marketing", "COO": "Operations",
        "ENGINEERING_MANAGER": "Engineering", "MARKETING_MANAGER": "Marketing", "OPERATIONS_MANAGER": "Operations",
        "SENIOR_ENGINEER": "Engineering", "FRONTEND_ENGINEER": "Engineering", "BACKEND_ENGINEER": "Engineering",
        "SMART_CONTRACT_AUDITOR": "Engineering", "QA_ENGINEER": "Engineering", "DEVOPS_ENGINEER": "Engineering",
        "SECURITY_AUDITOR": "Engineering", "JUNIOR_ENGINEER": "Engineering",
        "CONTENT_WRITER": "Marketing", "COMMUNITY_MANAGER": "Marketing", "MARKETING_SPECIALIST": "Marketing",
        "SOCIAL_MEDIA_MANAGER": "Marketing", "SEO_SPECIALIST": "Marketing", "DATA_ANALYST": "Operations",
      };

      const teamColorMap: Record<string, string> = {
        "Executive": "#7c3aed", "Engineering": "#3b82f6", "Marketing": "#f43f5e", "Operations": "#10b981",
      };

      const levelMap: Record<string, string> = {
        "CEO": "C_SUITE", "CTO": "C_SUITE", "CMO": "C_SUITE", "COO": "C_SUITE",
        "ENGINEERING_MANAGER": "MANAGER", "MARKETING_MANAGER": "MANAGER", "OPERATIONS_MANAGER": "MANAGER",
        "SENIOR_ENGINEER": "SENIOR_IC",
        "FRONTEND_ENGINEER": "IC", "BACKEND_ENGINEER": "IC", "SMART_CONTRACT_AUDITOR": "IC",
        "QA_ENGINEER": "IC", "DEVOPS_ENGINEER": "IC", "SECURITY_AUDITOR": "IC", "JUNIOR_ENGINEER": "JUNIOR_IC",
        "CONTENT_WRITER": "IC", "COMMUNITY_MANAGER": "IC", "MARKETING_SPECIALIST": "IC",
        "SOCIAL_MEDIA_MANAGER": "IC", "SEO_SPECIALIST": "IC", "DATA_ANALYST": "IC",
      };

      const role = roleMap[oc.id] || "IC";
      const dept = deptMap[role] || "Engineering";

      return {
        id: db?.id || oc.id,
        openclawId: oc.id,
        name: identity?.name || oc.name,
        slug: oc.id,
        role,
        hierarchyLevel: levelMap[role] || "IC",
        status: db?.status || "ACTIVE",
        department: dept,
        teamName: dept,
        teamColor: teamColorMap[dept] || "#3b82f6",
        model: oc.model,
        skillCount: skills.length,
        subagentCount: subagents.length,
        taskCount: db?._count?.assignedTasks || 0,
        childCount: db?._count?.childAgents || 0,
        lastActiveAt: db?.lastActiveAt?.toISOString() || new Date().toISOString(),
        modelConfigs: db?.modelConfigs || [{ provider: oc.model.split("/")[0]?.toUpperCase() || "ANTHROPIC", modelId: oc.model.split("/")[1] || oc.model, capability: "REASONING" }],
      };
    });

    // Apply filters
    let filtered = agents;
    if (department) filtered = filtered.filter((a) => a.department.toLowerCase() === department.toLowerCase());
    if (status) filtered = filtered.filter((a) => a.status === status);
    if (search) filtered = filtered.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()) || a.role.toLowerCase().includes(search.toLowerCase()));

    return NextResponse.json({ agents: filtered, pagination: { page: 1, limit: 50, total: filtered.length, pages: 1 } });
  } catch (error) {
    console.error("GET /api/agents error:", error);
    return NextResponse.json({ error: "Failed to fetch agents", detail: String(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const agent = await prisma.agent.create({
      data: {
        name: body.name, slug: body.slug, role: body.role, hierarchyLevel: body.hierarchyLevel,
        description: body.description, parentAgentId: body.parentAgentId, teamId: body.teamId,
        systemPrompt: body.systemPrompt, capabilities: body.capabilities ?? [], openclawId: body.openclawId,
      },
      include: { team: true, parentAgent: { select: { id: true, name: true } } },
    });
    return NextResponse.json(agent, { status: 201 });
  } catch (error) {
    console.error("POST /api/agents error:", error);
    return NextResponse.json({ error: "Failed to create agent" }, { status: 500 });
  }
}