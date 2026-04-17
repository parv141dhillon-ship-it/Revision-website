import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { RatingStars } from "@/components/RatingStars";
import { ReviewForm } from "@/components/ReviewForm";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function getResource(id: string) {
  const r = await prisma.resource.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, name: true, bio: true } },
      reviews: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });
  if (!r) return null;
  const count = r.reviews.length;
  const avg = count ? r.reviews.reduce((s, v) => s + v.rating, 0) / count : 0;
  return { ...r, ratingAvg: Math.round(avg * 10) / 10, ratingCount: count };
}

export default async function ResourcePage({ params }: { params: { id: string } }) {
  const r = await getResource(params.id);
  if (!r) notFound();
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  const alreadyReviewed = userId ? r.reviews.some((rv) => rv.userId === userId) : false;
  const tags = r.tags.split(",").map((t) => t.trim()).filter(Boolean);

  return (
    <div className="container-page py-10">
      <Link href="/browse" className="text-sm text-ink-500 hover:text-ink-900">← Back to browse</Link>

      <article className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 text-xs text-ink-500">
            <span className="chip capitalize">{r.type}</span>
            <span>•</span>
            <span>{r.subject}</span>
            <span>•</span>
            <span>{r.level}</span>
          </div>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{r.title}</h1>
          <div className="mt-3 flex items-center gap-3">
            <RatingStars value={r.ratingAvg} count={r.ratingCount} size="md" />
            <span className="text-sm text-ink-500">
              Uploaded by <span className="font-medium text-ink-700">{r.uploader.name}</span>
            </span>
          </div>

          <p className="mt-6 whitespace-pre-wrap text-ink-700">{r.description}</p>

          {r.url && (
            <a
              href={r.url}
              target="_blank"
              rel="noreferrer noopener"
              className="btn-primary mt-6"
            >
              Open resource
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M7 17L17 7" />
                <path d="M7 7h10v10" />
              </svg>
            </a>
          )}

          {r.body && (
            <div className="card mt-6 p-6">
              <h2 className="text-lg font-semibold">Content</h2>
              <div className="prose prose-ink mt-3 whitespace-pre-wrap text-ink-800">{r.body}</div>
            </div>
          )}

          {tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {tags.map((t) => (
                <span key={t} className="chip">#{t}</span>
              ))}
            </div>
          )}

          <section className="mt-12">
            <h2 className="text-xl font-semibold tracking-tight">Reviews ({r.ratingCount})</h2>
            {r.reviews.length === 0 ? (
              <p className="mt-2 text-sm text-ink-500">No reviews yet. Be the first to leave one.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {r.reviews.map((rv) => (
                  <li key={rv.id} className="card p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="grid h-8 w-8 place-items-center rounded-full bg-ink-100 text-xs font-semibold">
                          {rv.user.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-ink-900">{rv.user.name}</p>
                          <RatingStars value={rv.rating} size="sm" />
                        </div>
                      </div>
                      <time className="text-xs text-ink-400" dateTime={rv.createdAt.toISOString()}>
                        {rv.createdAt.toLocaleDateString()}
                      </time>
                    </div>
                    {rv.comment && <p className="mt-3 text-sm text-ink-700">{rv.comment}</p>}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6">
              {session ? (
                r.uploaderId === userId ? (
                  <p className="text-sm text-ink-500">You can&apos;t review your own resource.</p>
                ) : (
                  <>
                    {alreadyReviewed && (
                      <p className="mb-3 text-sm text-ink-500">
                        You&apos;ve already reviewed this resource. Submitting updates your rating.
                      </p>
                    )}
                    <ReviewForm resourceId={r.id} />
                  </>
                )
              ) : (
                <div className="card p-5 text-sm text-ink-600">
                  <Link href="/login" className="text-brand-700 hover:underline">Sign in</Link> to leave a review.
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:col-span-1">
          <div className="card p-5">
            <h3 className="text-sm font-semibold">About the uploader</h3>
            <p className="mt-2 text-sm font-medium text-ink-900">{r.uploader.name}</p>
            {r.uploader.bio && <p className="mt-1 text-sm text-ink-500">{r.uploader.bio}</p>}
          </div>
          <div className="card p-5">
            <h3 className="text-sm font-semibold">Details</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="Subject" value={r.subject} />
              <Row label="Level" value={r.level} />
              <Row label="Type" value={r.type} capitalize />
              <Row label="Uploaded" value={r.createdAt.toLocaleDateString()} />
            </dl>
          </div>
        </aside>
      </article>
    </div>
  );
}

function Row({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-500">{label}</dt>
      <dd className={`text-ink-900 ${capitalize ? "capitalize" : ""}`}>{value}</dd>
    </div>
  );
}
