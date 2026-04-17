import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const createSchema = z.object({
  title: z.string().min(3).max(160),
  description: z.string().min(10).max(2000),
  subject: z.string().min(2).max(80),
  level: z.string().min(1).max(60),
  type: z.enum(["notes", "worksheet", "video", "flashcards", "pastpaper", "other"]),
  tags: z.string().max(300).optional().default(""),
  url: z.string().url().max(500).optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
  body: z.string().max(20000).optional().or(z.literal("")).transform((v) => (v ? v : undefined)),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const subject = searchParams.get("subject")?.trim() ?? "";
  const level = searchParams.get("level")?.trim() ?? "";
  const type = searchParams.get("type")?.trim() ?? "";
  const sort = searchParams.get("sort") ?? "recent";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, parseInt(searchParams.get("pageSize") ?? "12", 10));

  const where: Record<string, unknown> = {};
  if (subject) where.subject = subject;
  if (level) where.level = level;
  if (type) where.type = type;
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { tags: { contains: q } },
      { subject: { contains: q } },
    ];
  }

  const [total, rows] = await Promise.all([
    prisma.resource.count({ where }),
    prisma.resource.findMany({
      where,
      include: {
        uploader: { select: { id: true, name: true } },
        reviews: { select: { rating: true } },
      },
      orderBy: sort === "recent" ? { createdAt: "desc" } : { title: "asc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const items = rows.map((r) => {
    const count = r.reviews.length;
    const avg = count ? r.reviews.reduce((s, v) => s + v.rating, 0) / count : 0;
    const { reviews: _r, ...rest } = r;
    return { ...rest, ratingAvg: Math.round(avg * 10) / 10, ratingCount: count };
  });

  // Optional client-side sort for top-rated
  if (sort === "top") items.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);

  return NextResponse.json({ items, page, pageSize, total });
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const role = (session.user as { role?: string }).role;
  if (role !== "EDUCATOR" && role !== "ADMIN") {
    return NextResponse.json({ error: "Only educators can upload resources" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const data = createSchema.parse(body);
    if (!data.url && !data.body) {
      return NextResponse.json({ error: "Provide a URL or content body" }, { status: 400 });
    }
    const resource = await prisma.resource.create({
      data: {
        title: data.title,
        description: data.description,
        subject: data.subject,
        level: data.level,
        type: data.type,
        tags: data.tags ?? "",
        url: data.url,
        body: data.body,
        uploaderId: (session.user as { id: string }).id,
      },
    });
    return NextResponse.json(resource, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input", issues: err.issues }, { status: 400 });
    }
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
