import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const workflows = await prisma.workflow.findMany({
      include: {
        steps: { include: { agent: { select: { id: true, name: true } } }, orderBy: { order: "asc" } },
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ workflows });
  } catch (error) {
    return NextResponse.json({ error: "Failed", detail: String(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const workflow = await prisma.workflow.create({
      data: {
        name: body.name, description: body.description,
        triggerType: body.triggerType || "MANUAL",
        steps: {
          create: (body.steps || []).map((s: { agentId: string; action: string }, i: number) => ({
            agentId: s.agentId, action: s.action, order: i + 1,
          })),
        },
      },
      include: { steps: { include: { agent: { select: { id: true, name: true } } } } },
    });
    return NextResponse.json(workflow, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create workflow", detail: String(error) }, { status: 500 });
  }
}