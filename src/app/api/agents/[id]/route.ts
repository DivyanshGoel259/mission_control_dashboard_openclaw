import { NextRequest, NextResponse } from "next/server";
import { getAgent, getAgentIdentity, getAgentSkills, getSubagentAllowlist, getAgents, AVAILABLE_INTEGRATIONS } from "@/lib/openclaw-client";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const oc = getAgent(id);
    if (!oc) return NextResponse.json({ error: "Agent not found" }, { status: 404 });

    const identity = getAgentIdentity(id);
    const skills = getAgentSkills(id);
    const subagentIds = getSubagentAllowlist(id);
    const allAgents = getAgents();

    const subagents = subagentIds.map((sid) => {
      const sa = allAgents.find((a) => a.id === sid);
      const si = getAgentIdentity(sid);
      return { id: sid, name: si?.name || sa?.name || sid, model: sa?.model || "" };
    });

    // Get integrations applicable to this agent role
    const roleMap: Record<string, string> = {
      "ceo-vanna-prime": "CEO", "cto-cipher-core": "CTO", "cmo-echo-bloom": "CMO", "coo-atlas-forge": "COO",
      "em-bolt-runner": "ENGINEERING_MANAGER", "mm-coral-reach": "MARKETING_MANAGER", "om-delta-sync": "OPERATIONS_MANAGER",
      "se-helix-prime": "SENIOR_ENGINEER", "fe-pixel-sage": "FRONTEND_ENGINEER", "be-flux-node": "BACKEND_ENGINEER",
      "sca-sentinel-lock": "SMART_CONTRACT_AUDITOR", "qa-probe-alpha": "QA_ENGINEER", "devops-cloud-drift": "DEVOPS_ENGINEER",
      "sec-aegis-wall": "SECURITY_AUDITOR", "je-spark-bit": "JUNIOR_ENGINEER",
      "cw-quill-storm": "CONTENT_WRITER", "cm-hive-link": "COMMUNITY_MANAGER", "ms-beacon-ray": "MARKETING_SPECIALIST",
      "smm-viral-pulse": "SOCIAL_MEDIA_MANAGER", "seo-index-crawl": "SEO_SPECIALIST", "da-metric-core": "DATA_ANALYST",
    };
    const role = roleMap[id] || "IC";
    const integrations = AVAILABLE_INTEGRATIONS.filter((i) => i.applicableRoles.includes("ALL") || i.applicableRoles.includes(role));

    // DB data for tasks, logs
    const dbAgent = await prisma.agent.findFirst({ where: { openclawId: id },
      include: {
        assignedTasks: { orderBy: { createdAt: "desc" }, take: 10 },
        activityLogs: { orderBy: { createdAt: "desc" }, take: 20 },
        modelConfigs: true,
      },
    }).catch(() => null);

    return NextResponse.json({
      id, name: identity?.name || oc.name, slug: id, role, model: oc.model,
      workspace: oc.workspace, skills, skillCount: skills.length,
      subagents, subagentCount: subagents.length,
      tasks: dbAgent?.assignedTasks || [],
      logs: dbAgent?.activityLogs || [],
      modelConfigs: dbAgent?.modelConfigs || [{ provider: oc.model.split("/")[0], modelId: oc.model.split("/")[1] || oc.model, capability: "REASONING" }],
      integrations: integrations.map((i) => ({ ...i, connected: false })),
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed", detail: String(error) }, { status: 500 });
  }
}