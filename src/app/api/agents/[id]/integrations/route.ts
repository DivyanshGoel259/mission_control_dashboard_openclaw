import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

function getIntegrationsPath(agentId: string): string {
  const base = process.env.USERPROFILE || process.env.HOME || "";
  const wsPath = path.join(base, ".openclaw", `workspace-${agentId}`, "integrations.json");
  const mainPath = path.join(base, ".openclaw", "workspace", "integrations", `${agentId}.json`);
  if (fs.existsSync(path.dirname(wsPath))) return wsPath;
  fs.mkdirSync(path.dirname(mainPath), { recursive: true });
  return mainPath;
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const fp = getIntegrationsPath(id);
    if (!fs.existsSync(fp)) return NextResponse.json({ integrations: {} });
    return NextResponse.json({ integrations: JSON.parse(fs.readFileSync(fp, "utf-8")) });
  } catch { return NextResponse.json({ integrations: {} }); }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { integrationId, config } = await req.json();
    const fp = getIntegrationsPath(id);
    const existing = fs.existsSync(fp) ? JSON.parse(fs.readFileSync(fp, "utf-8")) : {};
    existing[integrationId] = { ...config, connectedAt: new Date().toISOString() };
    fs.writeFileSync(fp, JSON.stringify(existing, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ error: String(error) }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const { integrationId } = await req.json();
    const fp = getIntegrationsPath(id);
    if (!fs.existsSync(fp)) return NextResponse.json({ success: true });
    const data = JSON.parse(fs.readFileSync(fp, "utf-8"));
    delete data[integrationId];
    fs.writeFileSync(fp, JSON.stringify(data, null, 2));
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ error: String(error) }, { status: 500 }); }
}