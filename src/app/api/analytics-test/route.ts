import { NextResponse } from "next/server";
import { getAgents } from "@/lib/openclaw-client";
export async function GET() {
  try {
    const agents = getAgents();
    return NextResponse.json({ ok: true, count: agents.length, first: agents[0]?.id });
  } catch(e) { return NextResponse.json({ error: String(e) }, { status: 500 }); }
}