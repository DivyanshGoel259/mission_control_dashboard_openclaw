import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const channels = await prisma.channel.findMany({
      where: { isArchived: false },
      include: {
        _count: { select: { members: true, messages: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: {
            sender: { select: { id: true, name: true, role: true } },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ channels });
  } catch (error) {
    console.error("GET /api/channels error:", error);
    return NextResponse.json({ error: "Failed to fetch channels" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const channel = await prisma.channel.create({
      data: {
        name: body.name,
        slug: body.slug,
        description: body.description,
        type: body.type ?? "GROUP",
      },
    });

    return NextResponse.json(channel, { status: 201 });
  } catch (error) {
    console.error("POST /api/channels error:", error);
    return NextResponse.json({ error: "Failed to create channel" }, { status: 500 });
  }
}
