import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ResourceCard } from "@/components/ResourceCard";
import { RatingStars } from "@/components/RatingStars";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login?next=/profile");

  const userId = (session.user as { id: string }).id;
  const [user, uploaded, reviews] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.resource.findMany({
      where: { uploaderId: userId },
      include: {
        uploader: { select: { id: true, name: true } },
        reviews: { select: { rating: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.review.findMany({
      where: { userId },
      include: { resource: { select: { id: true, title: true } } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const uploadedWithRating = uploaded.map((r) => {
    const count = r.reviews.length;
    const avg = count ? r.reviews.reduce((s, v) => s + v.rating, 0) / count : 0;
    const { reviews: _r, ...rest } = r;
    return { ...rest, ratingAvg: Math.round(avg * 10) / 10, ratingCount: count };
  });

  return (
    <div className="container-page py-10">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{user?.name}</h1>
          <p className="text-sm text-ink-500">
            {user?.email} · <span className="capitalize">{user?.role.toLowerCase()}</span>
          </p>
        </div>
        {(user?.role === "EDUCATOR" || user?.role === "ADMIN") && (
          <Link href="/upload" className="btn-primary">Upload new</Link>
        )}
      </header>

      {(user?.role === "EDUCATOR" || user?.role === "ADMIN") && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Your uploads ({uploadedWithRating.length})</h2>
          {uploadedWithRating.length === 0 ? (
            <p className="mt-2 text-sm text-ink-500">
              You haven&apos;t uploaded anything yet. <Link href="/upload" className="text-brand-700 hover:underline">Share your first resource</Link>.
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {uploadedWithRating.map((r) => <ResourceCard key={r.id} r={r} />)}
            </div>
          )}
        </section>
      )}

      <section className="mt-12">
        <h2 className="text-xl font-semibold">Your reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-sm text-ink-500">You haven&apos;t written any reviews yet.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {reviews.map((rv) => (
              <li key={rv.id} className="card p-4">
                <div className="flex items-center justify-between">
                  <Link href={`/resources/${rv.resource.id}`} className="text-sm font-medium hover:underline">
                    {rv.resource.title}
                  </Link>
                  <RatingStars value={rv.rating} size="sm" />
                </div>
                {rv.comment && <p className="mt-2 text-sm text-ink-700">{rv.comment}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
