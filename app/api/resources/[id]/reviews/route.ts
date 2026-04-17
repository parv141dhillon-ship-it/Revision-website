import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1500).optional(),
});

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const reviews = await prisma.review.findMany({
    where: { resourceId: params.id },
    include: { user: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ reviews });
}

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const payload = await req.json();
    const data = reviewSchema.parse(payload);
    const userId = (session.user as { id: string }).id;

    const resource = await prisma.resource.findUnique({ where: { id: params.id } });
    if (!resource) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (resource.uploaderId === userId) {
      return NextResponse.json({ error: "You cannot review your own resource" }, { status: 400 });
    }

    const review = await prisma.review.upsert({
      where: { resourceId_userId: { resourceId: params.id, userId } },
      create: {
        resourceId: params.id,
        userId,
        rating: data.rating,
        comment: data.comment,
      },
      update: { rating: data.rating, comment: data.comment },
      include: { user: { select: { id: true, name: true } } },
    });
    return NextResponse.json(review, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", issues: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
