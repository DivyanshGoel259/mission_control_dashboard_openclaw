import { NextRequest } from "next/server";
import { getAgents, getAgentIdentity, readConfig } from "@/lib/openclaw-client";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

const ROLE_MAP: Record<string, string> = {
  "ceo-vanna-prime": "CEO", "cto-cipher-core": "CTO", "cmo-echo-bloom": "CMO", "coo-atlas-forge": "COO",
  "em-bolt-runner": "ENGINEERING_MANAGER", "mm-coral-reach": "MARKETING_MANAGER", "om-delta-sync": "OPERATIONS_MANAGER",
  "se-helix-prime": "SENIOR_ENGINEER", "fe-pixel-sage": "FRONTEND_ENGINEER", "be-flux-node": "BACKEND_ENGINEER",
  "sca-sentinel-lock": "SMART_CONTRACT_AUDITOR", "qa-probe-alpha": "QA_ENGINEER",
  "devops-cloud-drift": "DEVOPS_ENGINEER", "sec-aegis-wall": "SECURITY_AUDITOR", "je-spark-bit": "JUNIOR_ENGINEER",
  "cw-quill-storm": "CONTENT_WRITER", "cm-hive-link": "COMMUNITY_MANAGER", "ms-beacon-ray": "MARKETING_SPECIALIST",
  "smm-viral-pulse": "SOCIAL_MEDIA_MANAGER", "seo-index-crawl": "SEO_SPECIALIST", "da-metric-core": "DATA_ANALYST",
};

const DEPT_MAP: Record<string, string> = {
  CEO: "Executive", CTO: "Engineering", CMO: "Marketing", COO: "Operations",
  ENGINEERING_MANAGER: "Engineering", MARKETING_MANAGER: "Marketing", OPERATIONS_MANAGER: "Operations",
  SENIOR_ENGINEER: "Engineering", FRONTEND_ENGINEER: "Engineering", BACKEND_ENGINEER: "Engineering",
  SMART_CONTRACT_AUDITOR: "Engineering", QA_ENGINEER: "Engineering", DEVOPS_ENGINEER: "Engineering",
  SECURITY_AUDITOR: "Engineering", JUNIOR_ENGINEER: "Engineering",
  CONTENT_WRITER: "Marketing", COMMUNITY_MANAGER: "Marketing", MARKETING_SPECIALIST: "Marketing",
  SOCIAL_MEDIA_MANAGER: "Marketing", SEO_SPECIALIST: "Marketing", DATA_ANALYST: "Operations",
};

function getSessionsDir(agentId: string): string | null {
  const config = readConfig();
  const agent = config.agents.list.find((a) => a.id === agentId);
  if (!agent) return null;
  const base = path.dirname(agent.workspace.replace("~", process.env.USERPROFILE || process.env.HOME || ""));
  return path.join(base, "agents", agentId, "sessions");
}

function getLatestJSONL(sessionsDir: string): string | null {
  try {
    const files = fs.readdirSync(sessionsDir)
      .filter((f) => f.endsWith(".jsonl"))
      .map((f) => ({ name: f, mtime: fs.statSync(path.join(sessionsDir, f)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime);
    return files[0] ? path.join(sessionsDir, files[0].name) : null;
  } catch { return null; }
}

function parseJSONLLine(line: string, agentName: string, agentRole: string, department: string, agentId: string) {
  try {
    const entry = JSON.parse(line);
    if (!entry.timestamp || !entry.type) return null;

    let level = "INFO";
    let message = "";
    let category = "SYSTEM";

    if (entry.type === "message" && entry.message) {
      const content = entry.message.content;
      const text = Array.isArray(content)
        ? content.find((c: { type: string }) => c.type === "text")?.text || ""
        : typeof content === "string" ? content : "";
      if (!text || text.length < 5) return null;
      const role = entry.message.role;
      if (role === "user") {
        message = "[in] " + text.substring(0, 100);
        category = "COMMS";
      } else {
        if (entry.message.usage?.cost?.total) {
          message = "🤖 Response ($" + entry.message.usage.cost.total.toFixed(4) + "): " + text.substring(0, 90);
        } else {
          message = "[res] " + text.substring(0, 100);
        }
        category = "MODEL";
      }
    } else if (entry.type === "tool_use") {
      message = "[tool] " + (entry.name || entry.tool || "unknown");
      category = "TASK";
      level = "DEBUG";
    } else if (entry.type === "error") {
      level = "ERROR";
      message = "[err] " + (entry.message || entry.error || "error");
      category = "SYSTEM";
    } else if (entry.type === "session") {
      message = "Session started";
      category = "SYSTEM";
    } else if (entry.type === "custom" && entry.data) {
      const d = entry.data;
      if (d.type === "sub_agent_spawn") { message = "[spawn] " + (d.agentId || "agent"); category = "TASK"; }
      else if (d.type === "tool_start") { message = "[run] " + (d.name || "tool"); category = "TASK"; level = "DEBUG"; }
      else if (d.type === "tool_end") { message = "[done] " + (d.name || "tool"); category = "TASK"; level = "DEBUG"; }
      else return null;
    } else {
      return null;
    }

    if (!message) return null;

    return {
      id: agentId + "-" + (entry.id || Date.now().toString(36)),
      timestamp: entry.timestamp,
      level, agentName, agentRole, department, message, category,
    };
  } catch { return null; }
}

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  const agents = getAgents();

  // Track file sizes for polling new lines
  const fileSizes: Record<string, number> = {};

  // Initialize file sizes
  for (const agent of agents) {
    const sessionsDir = getSessionsDir(agent.id);
    if (!sessionsDir) continue;
    const latest = getLatestJSONL(sessionsDir);
    if (latest) {
      try { fileSizes[agent.id] = fs.statSync(latest).size; } catch { fileSizes[agent.id] = 0; }
    }
  }

  const stream = new ReadableStream({
    async start(controller) {
      let closed = false;

      request.signal.addEventListener("abort", () => {
        closed = true;
        try { controller.close(); } catch { /* already closed */ }
      });

      // Send initial connected event
      controller.enqueue(encoder.encode("event: connected\ndata: " + JSON.stringify({ status: "ok", agents: agents.length }) + "\n\n"));

      // Poll for new log lines every 3 seconds
      while (!closed) {
        await new Promise((r) => setTimeout(r, 3000));
        if (closed) break;

        const newLogs: ReturnType<typeof parseJSONLLine>[] = [];

        for (const agent of agents) {
          const sessionsDir = getSessionsDir(agent.id);
          if (!sessionsDir) continue;
          const latest = getLatestJSONL(sessionsDir);
          if (!latest) continue;

          try {
            const stat = fs.statSync(latest);
            const prevSize = fileSizes[agent.id] || 0;

            if (stat.size > prevSize) {
              // Read only new bytes
              const fd = fs.openSync(latest, "r");
              const newBytes = stat.size - prevSize;
              const buf = Buffer.alloc(newBytes);
              fs.readSync(fd, buf, 0, newBytes, prevSize);
              fs.closeSync(fd);
              fileSizes[agent.id] = stat.size;

              const identity = getAgentIdentity(agent.id);
              const name = identity?.name || agent.name;
              const role = ROLE_MAP[agent.id] || "AGENT";
              const dept = DEPT_MAP[role] || "Engineering";

              const newLines = buf.toString("utf-8").split("\n").filter(Boolean);
              for (const line of newLines) {
                const parsed = parseJSONLLine(line, name, role, dept, agent.id);
                if (parsed) newLogs.push(parsed);
              }
            } else if (stat.size < prevSize) {
              // File rotated — new session
              fileSizes[agent.id] = stat.size;
            }
          } catch { /* file may not exist yet */ }
        }

        if (newLogs.length > 0 && !closed) {
          try {
            controller.enqueue(encoder.encode(
              "event: logs\ndata: " + JSON.stringify({ logs: newLogs }) + "\n\n"
            ));
          } catch { closed = true; }
        } else if (!closed) {
          // Heartbeat to keep connection alive
          try { controller.enqueue(encoder.encode(": heartbeat\n\n")); } catch { closed = true; }
        }
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}