import { SearchBar } from "@/components/SearchBar";
import { ResourceCard } from "@/components/ResourceCard";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

interface SearchParams {
  q?: string;
  subject?: string;
  level?: string;
  type?: string;
  sort?: string;
  page?: string;
}

async function fetchResources(params: SearchParams) {
  const page = Math.max(1, parseInt(params.page ?? "1", 10));
  const pageSize = 12;
  const where: Record<string, unknown> = {};
  if (params.subject) where.subject = params.subject;
  if (params.level) where.level = params.level;
  if (params.type) where.type = params.type;
  if (params.q) {
    where.OR = [
      { title: { contains: params.q } },
      { description: { contains: params.q } },
      { tags: { contains: params.q } },
      { subject: { contains: params.q } },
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
      orderBy: params.sort === "title" ? { title: "asc" } : { createdAt: "desc" },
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
  if (params.sort === "top") {
    items.sort((a, b) => b.ratingAvg - a.ratingAvg || b.ratingCount - a.ratingCount);
  }
  return { items, total, page, pageSize };
}

export default async function BrowsePage({ searchParams }: { searchParams: SearchParams }) {
  const { items, total, page, pageSize } = await fetchResources(searchParams);
  const pages = Math.max(1, Math.ceil(total / pageSize));

  const buildHref = (updates: Partial<SearchParams>) => {
    const next: SearchParams = { ...searchParams, ...updates };
    const sp = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) sp.set(k, String(v));
    });
    const qs = sp.toString();
    return `/browse${qs ? `?${qs}` : ""}`;
  };

  return (
    <div className="container-page py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-semibold tracking-tight">Browse resources</h1>
        <p className="text-sm text-ink-500">
          {total} {total === 1 ? "result" : "results"}
          {searchParams.q ? ` for “${searchParams.q}”` : ""}
        </p>
      </header>

      <SearchBar />

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1">
          <Link href={buildHref({ sort: "recent", page: "1" })} className={`chip ${!searchParams.sort || searchParams.sort === "recent" ? "bg-ink-900 text-white" : ""}`}>Recent</Link>
          <Link href={buildHref({ sort: "top", page: "1" })} className={`chip ${searchParams.sort === "top" ? "bg-ink-900 text-white" : ""}`}>Top rated</Link>
          <Link href={buildHref({ sort: "title", page: "1" })} className={`chip ${searchParams.sort === "title" ? "bg-ink-900 text-white" : ""}`}>A–Z</Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-ink-500">No resources match your filters.</p>
          <Link href="/browse" className="btn-secondary mt-4">Clear filters</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((r) => (
            <ResourceCard key={r.id} r={r} />
          ))}
        </div>
      )}

      {pages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => {
            const n = i + 1;
            const active = n === page;
            return (
              <Link
                key={n}
                href={buildHref({ page: String(n) })}
                className={active ? "btn-primary" : "btn-secondary"}
                aria-current={active ? "page" : undefined}
              >
                {n}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
