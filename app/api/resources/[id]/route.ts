import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const r = await prisma.resource.findUnique({
    where: { id: params.id },
    include: {
      uploader: { select: { id: true, name: true } },
      reviews: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!r) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const count = r.reviews.length;
  const avg = count ? r.reviews.reduce((s, v) => s + v.rating, 0) / count : 0;
  return NextResponse.json({
    ...r,
    ratingAvg: Math.round(avg * 10) / 10,
    ratingCount: count,
  });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const resource = await prisma.resource.findUnique({ where: { id: params.id } });
  if (!resource) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const userId = (session.user as { id: string }).id;
  const role = (session.user as { role: string }).role;
  if (resource.uploaderId !== userId && role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.resource.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}
