import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const cursor = searchParams.get("cursor");
    const limit = parseInt(searchParams.get("limit") ?? "50");

    const messages = await prisma.message.findMany({
      where: { channelId: id },
      include: {
        sender: {
          select: { id: true, name: true, role: true, slug: true, status: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = messages.length > limit;
    const items = hasMore ? messages.slice(0, -1) : messages;

    return NextResponse.json({
      messages: items.reverse(),
      nextCursor: hasMore ? items[0]?.id : null,
    });
  } catch (error) {
    console.error("GET /api/channels/[id]/messages error:", error);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const message = await prisma.message.create({
      data: {
        content: body.content,
        type: body.type ?? "TEXT",
        channelId: id,
        senderId: body.senderId,
        replyToId: body.replyToId,
      },
      include: {
        sender: {
          select: { id: true, name: true, role: true, slug: true },
        },
      },
    });

    // Update channel timestamp
    await prisma.channel.update({
      where: { id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("POST /api/channels/[id]/messages error:", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}
