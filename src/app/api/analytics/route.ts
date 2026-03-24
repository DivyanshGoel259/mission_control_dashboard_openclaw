import { NextRequest, NextResponse } from "next/server";
import { getAgents, getAgentIdentity } from "@/lib/openclaw-client";
import { prisma } from "@/lib/db";

const DEPT_MAP: Record<string, string> = {
  CEO:"Executive", CTO:"Engineering", CMO:"Marketing", COO:"Operations",
  ENGINEERING_MANAGER:"Engineering", MARKETING_MANAGER:"Marketing", OPERATIONS_MANAGER:"Operations",
  SENIOR_ENGINEER:"Engineering", FRONTEND_ENGINEER:"Engineering", BACKEND_ENGINEER:"Engineering",
  SMART_CONTRACT_AUDITOR:"Engineering", QA_ENGINEER:"Engineering", DEVOPS_ENGINEER:"Engineering",
  SECURITY_AUDITOR:"Engineering", JUNIOR_ENGINEER:"Engineering",
  CONTENT_WRITER:"Marketing", COMMUNITY_MANAGER:"Marketing", MARKETING_SPECIALIST:"Marketing",
  SOCIAL_MEDIA_MANAGER:"Marketing", SEO_SPECIALIST:"Marketing",
  DATA_ANALYST:"Operations",
};

const MODEL_COLORS = ["#8b5cf6","#a78bfa","#3b82f6","#60a5fa","#10b981","#34d399","#f59e0b","#f43f5e"];
const PROVIDER_COLORS: Record<string,string> = { anthropic:"#8b5cf6", openai:"#3b82f6", google:"#10b981", ollama:"#f59e0b" };
const TYPE_COLORS: Record<string,string> = {
  GENERAL:"#8b5cf6", DEVELOPMENT:"#3b82f6", MARKETING:"#ec4899",
  OPERATIONS:"#10b981", SECURITY_AUDIT:"#f59e0b", CODE_REVIEW:"#06b6d4",
  CONTENT:"#34d399", RESEARCH:"#8b5cf6", DEPLOYMENT:"#6366f1",
};

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "30d";
    const days = range === "24h" ? 1 : range === "7d" ? 7 : range === "90d" ? 90 : 30;

    // ── OpenClaw agents ───────────────────────────────────────────
    const agents = getAgents();
    const totalAgents = agents.length;

    // ── Model distribution (always has data from config) ──────────
    const modelMap: Record<string,number> = {};
    agents.forEach(a => { const m = a.model.split("/").pop() || a.model; modelMap[m] = (modelMap[m]||0)+1; });
    const modelUsageData = Object.entries(modelMap).map(([model,count],i) => ({
      model: model.length > 22 ? model.substring(0,22)+"…" : model,
      calls: count,
      color: MODEL_COLORS[i % MODEL_COLORS.length],
    }));

    // ── Provider distribution (always has data from config) ───────
    const providerMap: Record<string,number> = {};
    agents.forEach(a => { const p = a.model.includes("/") ? a.model.split("/")[0] : "anthropic"; providerMap[p]=(providerMap[p]||0)+1; });
    const costBreakdownData = Object.entries(providerMap).map(([name,count]) => ({
      name: name.charAt(0).toUpperCase()+name.slice(1), value: count,
      color: PROVIDER_COLORS[name] || "#6366f1",
    }));

    // ── DB queries (all safe with .catch) ────────────────────────
    const totalTasks = await prisma.task.count().catch(()=>0);
    const completedTasks = await prisma.task.count({ where:{ status:"COMPLETED" } }).catch(()=>0);
    const tasksByStatus = await prisma.task.groupBy({ by:["status"], _count:{ id:true } }).catch(()=>[]);
    const tasksByType = await prisma.task.groupBy({ by:["type"], _count:{ id:true } }).catch(()=>[]);
    const dbAgents = await prisma.agent.findMany({ select:{ id:true, openclawId:true, name:true, role:true } }).catch(()=>[]);

    // ── Task type distribution ────────────────────────────────────
    const typeTotal = tasksByType.reduce((s:number,t:{ _count:{id:number} })=>s+t._count.id, 0);
    const taskTypeData = typeTotal > 0
      ? (tasksByType as Array<{ type:string; _count:{ id:number } }>).map(t=>({
          name: t.type||"Other",
          value: Math.round((t._count.id/typeTotal)*100),
          color: TYPE_COLORS[t.type]||"#6366f1",
        })).sort((a,b)=>b.value-a.value)
      : [];

    // ── Daily performance chart ───────────────────────────────────
    const allTasks = await prisma.task.findMany({ select:{ createdAt:true, status:true } }).catch(()=>[]);
    const perfMap: Record<string,{tasks:number;done:number}> = {};
    for (let i=days-1; i>=0; i--) {
      const d = new Date(Date.now()-i*86400000);
      const key = d.toLocaleDateString("en-US",{month:"short",day:"numeric"});
      perfMap[key] = { tasks:0, done:0 };
    }
    allTasks.forEach((t:{ createdAt:Date; status:string })=>{
      const key = new Date(t.createdAt).toLocaleDateString("en-US",{month:"short",day:"numeric"});
      if (perfMap[key]) { perfMap[key].tasks++; if(t.status==="COMPLETED") perfMap[key].done++; }
    });
    const performanceData = Object.entries(perfMap).map(([date,v])=>({
      date, tasks:v.tasks, efficiency: v.tasks>0?Math.round((v.done/v.tasks)*100):0,
    }));

    // ── Agent leaderboard ─────────────────────────────────────────
    const taskCounts = await prisma.task.groupBy({
      by:["assigneeId"], _count:{ id:true }, orderBy:{ _count:{ id:"desc" } }, take:10
    }).catch(()=>[]);
    const maxTasks = (taskCounts[0] as { _count:{id:number} }|undefined)?._count?.id || 1;
    const leaderboard = (taskCounts as Array<{ assigneeId:string|null; _count:{id:number} }>)
      .map((row, idx) => {
        if (!row.assigneeId) return null;
        const dbA = dbAgents.find(a=>a.id===row.assigneeId);
        if (!dbA) return null;
        const identity = getAgentIdentity(dbA.openclawId||"");
        return { rank:idx+1, agentId:dbA.openclawId||dbA.id, name:identity?.name||dbA.name, role:dbA.role, tasksCompleted:row._count.id, maxTasks };
      }).filter(Boolean);

    // Fill leaderboard to 5 with zero-task agents from config
    const covered = new Set(leaderboard.map(a=>a?.agentId));
    for (const agent of agents) {
      if (leaderboard.length >= 5) break;
      if (covered.has(agent.id)) continue;
      const identity = getAgentIdentity(agent.id);
      leaderboard.push({ rank:leaderboard.length+1, agentId:agent.id, name:identity?.name||agent.name, role:"AGENT", tasksCompleted:0, maxTasks });
    }

    // ── Department performance ────────────────────────────────────
    const deptStats: Record<string,{tasks:number;done:number}> = {
      Engineering:{tasks:0,done:0}, Marketing:{tasks:0,done:0}, Operations:{tasks:0,done:0}, Executive:{tasks:0,done:0},
    };
    // Count agents per department
    agents.forEach(a => {
      const dbA = dbAgents.find(d=>d.openclawId===a.id);
      const role = dbA?.role||"";
      const dept = DEPT_MAP[role]||"Engineering";
      if (!deptStats[dept]) deptStats[dept]={tasks:0,done:0};
    });
    const allTasksFull = await prisma.task.findMany({ select:{ status:true, assigneeId:true } }).catch(()=>[]);
    allTasksFull.forEach((t:{ status:string; assigneeId:string|null })=>{
      const dbA = dbAgents.find(a=>a.id===t.assigneeId);
      const dept = DEPT_MAP[dbA?.role||""]||"Engineering";
      if (deptStats[dept]) { deptStats[dept].tasks++; if(t.status==="COMPLETED") deptStats[dept].done++; }
    });

    // Department stat: show agent count too
    const agentsByDept: Record<string,number> = { Engineering:0, Marketing:0, Operations:0, Executive:0 };
    agents.forEach(a => {
      const dbA = dbAgents.find(d=>d.openclawId===a.id);
      const dept = DEPT_MAP[dbA?.role||""]||"Engineering";
      if (agentsByDept[dept]!==undefined) agentsByDept[dept]++;
    });

    const departmentData = Object.entries(deptStats).map(([dept,v])=>({
      dept, agents: agentsByDept[dept]||0, tasks:v.tasks, efficiency:v.tasks>0?Math.round((v.done/v.tasks)*100):0,
    }));

    return NextResponse.json({
      totalTasks, tasksCompleted:completedTasks, totalAgents, activeAgents:totalAgents, totalCost:0, avgResponseTime:"< 2s",
      performanceData, taskTypeData, modelUsageData, costBreakdownData, departmentData, leaderboard,
    });
  } catch (error) {
    console.error("[analytics] ERROR:", error);
    const detail = error instanceof Error ? error.stack || error.message : String(error);
    return NextResponse.json({ error:"Failed", detail }, { status:500 });
  }
}