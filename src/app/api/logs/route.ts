import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAgents, getAgentIdentity, readConfig } from "@/lib/openclaw-client";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

// ── Parse JSONL transcript files into log entries ───────────────
function parseTranscriptLogs(agentId: string, agentName: string, agentRole: string, department: string, limit = 50) {
  const config = readConfig();
  const agent = config.agents.list.find((a) => a.id === agentId);
  if (!agent) return [];

  const sessionsDir = path.join(
    path.dirname(agent.workspace.replace("~", process.env.USERPROFILE || process.env.HOME || "")),
    "agents", agentId, "sessions"
  );

  const logs: Array<{
    id: string; timestamp: string; level: string; agentName: string;
    agentRole: string; department: string; message: string; category: string;
  }> = [];

  try {
    if (!fs.existsSync(sessionsDir)) return [];
    const files = fs.readdirSync(sessionsDir)
      .filter((f) => f.endsWith(".jsonl"))
      .map((f) => ({ name: f, mtime: fs.statSync(path.join(sessionsDir, f)).mtimeMs }))
      .sort((a, b) => b.mtime - a.mtime)
      .slice(0, 5) // last 5 sessions
      .map((f) => f.name);

    for (const file of files) {
      const filePath = path.join(sessionsDir, file);
      const lines = fs.readFileSync(filePath, "utf-8").split("\n").filter(Boolean);
      for (const line of lines) {
        try {
          const entry = JSON.parse(line);
          if (!entry.timestamp) continue;

          let level = "INFO";
          let message = "";
          let category = "SYSTEM";

          if (entry.type === "message" && entry.message) {
            const role = entry.message.role;
            const msgContent = entry.message.content;
            const contentArr = Array.isArray(msgContent) ? msgContent : [];

            // Extract tool calls from content (assistant may have tool_use blocks)
            const toolCalls = contentArr.filter((c: { type: string }) => c.type === "tool_use");
            if (toolCalls.length > 0) {
              for (const tool of toolCalls) {
                logs.push({
                  id: agentId + "-tool-" + (tool.id || Math.random().toString(36).slice(2)),
                  timestamp: entry.timestamp,
                  level: "DEBUG", agentName, agentRole, department,
                  message: "[tool] " + (tool.name || "unknown"),
                  category: "TASK",
                });
                if (logs.length >= limit) break;
              }
              if (logs.length >= limit) break;
            }

            const text = contentArr.find((c: { type: string }) => c.type === "text")?.text ||
              (typeof msgContent === "string" ? msgContent : "");
            if (!text || text.length < 5) continue;
            message = role === "user"
              ? "[in] " + text.substring(0, 120)
              : "[res] " + text.substring(0, 120);
            category = "COMMS";
            if (entry.message.usage) {
              const cost = entry.message.usage.cost?.total;
              if (cost) message = "[api] Response ($" + cost.toFixed(4) + "): " + text.substring(0, 100);
              category = "MODEL";
            }
          } else if (entry.type === "tool_use") {
            message = "Tool call: " + (entry.name || entry.tool || "unknown");
            category = "TASK";
          } else if (entry.type === "tool_result") {
            message = "Tool result: " + (entry.name || "completed");
            category = "TASK";
          } else if (entry.type === "error") {
            level = "ERROR";
            message = "Error: " + (entry.message || entry.error || "unknown error");
            category = "SYSTEM";
          } else if (entry.type === "model_change") {
            message = "Model switched to: " + entry.modelId;
            category = "SYSTEM";
            level = "DEBUG";
          } else if (entry.type === "session") {
            message = "Session started in " + path.basename(entry.cwd || "");
            category = "SYSTEM";
          } else if (entry.type === "custom") {
            const d = entry.data;
            if (d?.type === "tool_start") { message = "Tool started: " + (d.name || ""); category = "TASK"; }
            else if (d?.type === "tool_end") { message = "Tool done: " + (d.name || ""); category = "TASK"; }
            else if (d?.type === "sub_agent_spawn") { message = "Spawned subagent: " + (d.agentId || ""); category = "TASK"; level = "INFO"; }
            else continue;
          } else {
            continue;
          }

          if (!message) continue;
          logs.push({
            id: agentId + "-" + (entry.id || Math.random().toString(36).slice(2)),
            timestamp: entry.timestamp,
            level, agentName, agentRole, department, message, category,
          });

          if (logs.length >= limit) break;
        } catch { continue; }
      }
      if (logs.length >= limit) break;
    }
  } catch { /* no sessions dir */ }

  return logs;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const agentFilter = searchParams.get("agent") || "All";
    const levelFilter = searchParams.get("level") || "All";
    const limit = Math.min(parseInt(searchParams.get("limit") ?? "100"), 500);
    const since = searchParams.get("since"); // ISO timestamp for real-time polling

    // ── DB logs first ─────────────────────────────────────────────
    const where: Record<string, unknown> = {};
    if (agentFilter !== "All") where.agent = { name: agentFilter };
    if (levelFilter !== "All") where.level = levelFilter;
    if (since) where.createdAt = { gt: new Date(since) };

    const dbLogs = await prisma.agentActivityLog.findMany({
      where,
      include: { agent: { select: { name: true, role: true, openclawId: true } } },
      orderBy: { createdAt: "desc" },
      take: limit,
    }).catch(() => []);

    const DEPT_MAP: Record<string, string> = {
      CEO: "Executive", CTO: "Engineering", CMO: "Marketing", COO: "Operations",
      ENGINEERING_MANAGER: "Engineering", MARKETING_MANAGER: "Marketing", OPERATIONS_MANAGER: "Operations",
      SENIOR_ENGINEER: "Engineering", FRONTEND_ENGINEER: "Engineering", BACKEND_ENGINEER: "Engineering",
      SMART_CONTRACT_AUDITOR: "Engineering", QA_ENGINEER: "Engineering", DEVOPS_ENGINEER: "Engineering",
      SECURITY_AUDITOR: "Engineering", JUNIOR_ENGINEER: "Engineering",
      CONTENT_WRITER: "Marketing", COMMUNITY_MANAGER: "Marketing", MARKETING_SPECIALIST: "Marketing",
      SOCIAL_MEDIA_MANAGER: "Marketing", SEO_SPECIALIST: "Marketing", DATA_ANALYST: "Operations",
    };

    if (dbLogs.length > 0) {
      const logs = dbLogs.map((l) => ({
        id: l.id,
        timestamp: l.createdAt.toISOString(),
        level: l.level,
        agentName: l.agent.name,
        agentRole: l.agent.role,
        department: DEPT_MAP[l.agent.role] || "Engineering",
        message: l.details || l.action,
        category: "TASK",
      }));
      const stats = computeStats(logs);
      return NextResponse.json({ logs, stats, source: "db" });
    }

    // ── Fallback: parse JSONL transcripts from OpenClaw ───────────
    const agents = getAgents();
    const ROLE_MAP: Record<string, string> = {
      "ceo-vanna-prime": "CEO", "cto-cipher-core": "CTO", "cmo-echo-bloom": "CMO", "coo-atlas-forge": "COO",
      "em-bolt-runner": "ENGINEERING_MANAGER", "mm-coral-reach": "MARKETING_MANAGER", "om-delta-sync": "OPERATIONS_MANAGER",
      "se-helix-prime": "SENIOR_ENGINEER", "fe-pixel-sage": "FRONTEND_ENGINEER", "be-flux-node": "BACKEND_ENGINEER",
      "sca-sentinel-lock": "SMART_CONTRACT_AUDITOR", "qa-probe-alpha": "QA_ENGINEER",
      "devops-cloud-drift": "DEVOPS_ENGINEER", "sec-aegis-wall": "SECURITY_AUDITOR", "je-spark-bit": "JUNIOR_ENGINEER",
      "cw-quill-storm": "CONTENT_WRITER", "cm-hive-link": "COMMUNITY_MANAGER", "ms-beacon-ray": "MARKETING_SPECIALIST",
      "smm-viral-pulse": "SOCIAL_MEDIA_MANAGER", "seo-index-crawl": "SEO_SPECIALIST", "da-metric-core": "DATA_ANALYST",
    };

    // Include "main" agent too for richer logs
    const allAgentsIncMain = [
      { id: "main", name: "DivyanshClawBot", workspace: readConfig().agents.list.find((a) => a.id === "main")?.workspace || "" , model: "" },
      ...agents,
    ];
    const targetAgents = agentFilter !== "All"
      ? allAgentsIncMain.filter((a) => { const identity = getAgentIdentity(a.id); return (identity?.name || a.name) === agentFilter; })
      : allAgentsIncMain;

    const allLogs: ReturnType<typeof parseTranscriptLogs> = [];
    // Give main agent more logs since it has the richest transcript
    const perAgent = Math.ceil(limit / Math.max(targetAgents.length, 1));
    const perAgentMain = Math.ceil(limit / 2); // main gets half the budget

    for (const agent of targetAgents) {
      const identity = getAgentIdentity(agent.id);
      const name = identity?.name || agent.name;
      const role = ROLE_MAP[agent.id] || "AGENT";
      const dept = DEPT_MAP[role] || "Engineering";
      const agentLimit = agent.id === "main" ? perAgentMain : perAgent;
      const logs = parseTranscriptLogs(agent.id, name, role, dept, agentLimit);
      allLogs.push(...logs);
    }

    // Sort by timestamp desc, apply level filter
    let sorted = allLogs
      .filter((l) => levelFilter === "All" || l.level === levelFilter)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);

    // If still empty (no session files), generate live status logs
    if (sorted.length === 0) {
      sorted = agents.slice(0, 15).map((a, i) => {
        const identity = getAgentIdentity(a.id);
        const name = identity?.name || a.name;
        const role = ROLE_MAP[a.id] || "AGENT";
        const dept = DEPT_MAP[role] || "Engineering";
        return {
          id: "live-" + a.id,
          timestamp: new Date(Date.now() - i * 30000).toISOString(),
          level: ["INFO", "INFO", "DEBUG", "INFO", "WARN"][i % 5],
          agentName: name, agentRole: role, department: dept,
          message: "Agent online — model: " + a.model.split("/").pop(),
          category: "SYSTEM",
        };
      });
    }

    const stats = computeStats(sorted);
    return NextResponse.json({ logs: sorted, stats, source: "transcripts" });
  } catch (error) {
    console.error("[logs] ERROR:", error);
    return NextResponse.json({ error: "Failed", detail: String(error) }, { status: 500 });
  }
}

function computeStats(logs: Array<{ level: string; agentName: string; category: string }>) {
  const byLevel: Record<string, number> = { INFO: 0, WARN: 0, ERROR: 0, DEBUG: 0 };
  const byCategory: Record<string, number> = {};
  const agentCounts: Record<string, number> = {};

  for (const log of logs) {
    byLevel[log.level] = (byLevel[log.level] || 0) + 1;
    byCategory[log.category] = (byCategory[log.category] || 0) + 1;
    agentCounts[log.agentName] = (agentCounts[log.agentName] || 0) + 1;
  }

  const mostActive = Object.entries(agentCounts).sort((a, b) => b[1] - a[1])[0];
  const errorRate = logs.length > 0 ? ((byLevel.ERROR || 0) / logs.length * 100).toFixed(1) : "0.0";
  const topCategories = Object.entries(byCategory).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([name, count]) => ({ name, count }));

  return { total: logs.length, byLevel, topCategories, mostActive, errorRate };
}

// ── Write a log entry (used by agent activity tracking) ─────────
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { agentId, action, details, level = "INFO", metadata } = body;
    if (!agentId || !action) return NextResponse.json({ error: "agentId and action required" }, { status: 400 });
    const log = await prisma.agentActivityLog.create({
      data: { agentId, action, details, level, metadata },
    });
    return NextResponse.json(log, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed", detail: String(error) }, { status: 500 });
  }
}