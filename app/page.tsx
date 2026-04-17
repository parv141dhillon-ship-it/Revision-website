import Link from "next/link";
import { SearchBar } from "@/components/SearchBar";
import { ResourceCard } from "@/components/ResourceCard";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getFeatured() {
  const rows = await prisma.resource.findMany({
    include: {
      uploader: { select: { id: true, name: true } },
      reviews: { select: { rating: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
  return rows.map((r) => {
    const count = r.reviews.length;
    const avg = count ? r.reviews.reduce((s, v) => s + v.rating, 0) / count : 0;
    const { reviews: _r, ...rest } = r;
    return { ...rest, ratingAvg: Math.round(avg * 10) / 10, ratingCount: count };
  });
}

export default async function HomePage() {
  const featured = await getFeatured();
  return (
    <div>
      <section className="relative overflow-hidden border-b border-ink-100 bg-white">
        <div className="container-page py-14 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip">For students & educators</span>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Revise smarter with resources you can trust.
            </h1>
            <p className="mt-4 text-lg text-ink-500">
              Search high-quality notes, worksheets, and past papers — uploaded and rated by
              a community of educators and students.
            </p>
            <div className="mt-8">
              <SearchBar />
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-ink-500">
              <Link href="/browse" className="underline-offset-4 hover:underline">
                Explore all resources →
              </Link>
              <span aria-hidden>•</span>
              <Link href="/register?role=EDUCATOR" className="underline-offset-4 hover:underline">
                Become a contributor
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Recently added</h2>
            <p className="text-sm text-ink-500">Fresh revision material from the community.</p>
          </div>
          <Link href="/browse" className="hidden text-sm text-brand-700 hover:underline sm:inline">
            View all
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="card mt-6 p-10 text-center">
            <p className="text-ink-500">
              No resources yet. If you&apos;re an educator,{" "}
              <Link href="/upload" className="text-brand-700 underline-offset-4 hover:underline">
                upload the first one
              </Link>
              .
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((r) => (
              <ResourceCard key={r.id} r={r} />
            ))}
          </div>
        )}
      </section>

      <section className="container-page py-12">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Feature title="Built for clarity" body="A calm, accessible interface that respects keyboard, screen reader, and reduced motion preferences." />
          <Feature title="Find it fast" body="Full-text search across titles, descriptions, and tags, plus filters for subject, level, and type." />
          <Feature title="Quality, rated" body="Star ratings and reviews help the best resources rise to the top — no gatekeeping." />
        </div>
      </section>
    </div>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div className="card p-6">
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-ink-500">{body}</p>
    </div>
  );
}
