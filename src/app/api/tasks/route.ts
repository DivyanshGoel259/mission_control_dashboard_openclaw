import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const assigneeId = searchParams.get("assigneeId");
    const limit = parseInt(searchParams.get("limit") ?? "50");

    const VALID_STATUSES = ["PENDING","IN_PROGRESS","IN_REVIEW","BLOCKED","COMPLETED","CANCELLED"];
    const VALID_PRIORITIES = ["CRITICAL","HIGH","MEDIUM","LOW"];
    const where: Record<string, unknown> = { deletedAt: null };
    if (status && VALID_STATUSES.includes(status)) where.status = status;
    if (priority && VALID_PRIORITIES.includes(priority)) where.priority = priority;
    if (assigneeId) where.assigneeId = assigneeId;

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          assignee: { select: { id: true, name: true, role: true } },
          creator: { select: { id: true, name: true } },
          _count: { select: { subtasks: true } },
        },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);
    return NextResponse.json({ tasks, total });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tasks", detail: String(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const task = await prisma.task.create({
      data: {
        title: body.title, description: body.description, status: body.status || "PENDING",
        priority: body.priority || "MEDIUM", type: body.type || "GENERAL",
        assigneeId: body.assigneeId, creatorId: body.creatorId, dueAt: body.dueAt ? new Date(body.dueAt) : undefined,
        tags: body.tags || [],
      },
      include: { assignee: { select: { id: true, name: true } } },
    });
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create task", detail: String(error) }, { status: 500 });
  }
}