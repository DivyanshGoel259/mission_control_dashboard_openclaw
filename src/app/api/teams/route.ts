import { NextRequest, NextResponse } from "next/server";
import { getAgents, getAgentIdentity } from "@/lib/openclaw-client";

const TEAMS = [
  { id: "executive", name: "Executive", slug: "executive", color: "#7c3aed", description: "C-Suite leadership" },
  { id: "engineering", name: "Engineering", slug: "engineering", color: "#3b82f6", description: "Product development and infrastructure" },
  { id: "marketing", name: "Marketing", slug: "marketing", color: "#f43f5e", description: "Growth, content, and brand" },
  { id: "operations", name: "Operations", slug: "operations", color: "#10b981", description: "Data, analytics, and ops" },
];

const AGENT_TEAM: Record<string, string> = {
  "ceo-vanna-prime": "executive", "cto-cipher-core": "executive", "cmo-echo-bloom": "executive", "coo-atlas-forge": "executive",
  "em-bolt-runner": "engineering", "se-helix-prime": "engineering", "fe-pixel-sage": "engineering", "be-flux-node": "engineering",
  "sca-sentinel-lock": "engineering", "qa-probe-alpha": "engineering", "devops-cloud-drift": "engineering", "sec-aegis-wall": "engineering", "je-spark-bit": "engineering",
  "mm-coral-reach": "marketing", "cw-quill-storm": "marketing", "cm-hive-link": "marketing", "ms-beacon-ray": "marketing", "smm-viral-pulse": "marketing", "seo-index-crawl": "marketing",
  "om-delta-sync": "operations", "da-metric-core": "operations",
};

export async function GET() {
  try {
    const agents = getAgents();
    const teams = TEAMS.map((team) => {
      const members = agents
        .filter((a) => AGENT_TEAM[a.id] === team.id)
        .map((a) => {
          const identity = getAgentIdentity(a.id);
          return { id: a.id, name: identity?.name || a.name, model: a.model, status: "active" };
        });
      return { ...team, members, memberCount: members.length };
    });
    return NextResponse.json({ teams });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch teams", detail: String(error) }, { status: 500 });
  }
}