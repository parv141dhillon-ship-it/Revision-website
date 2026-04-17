"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RatingStars } from "./RatingStars";

export function ReviewForm({ resourceId }: { resourceId: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) {
      setError("Please pick a rating.");
      return;
    }
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/resources/${resourceId}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, comment: comment || undefined }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error ?? "Could not submit your review.");
      return;
    }
    setComment("");
    setRating(0);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card p-5">
      <h3 className="text-base font-semibold">Leave a review</h3>
      <p className="mt-1 text-sm text-ink-500">Your feedback helps other students.</p>
      <div className="mt-3">
        <RatingStars value={rating} onChange={setRating} readOnly={false} size="lg" label="Your rating" />
      </div>
      <label className="mt-4 block">
        <span className="label">Comment (optional)</span>
        <textarea
          className="input min-h-[96px]"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1500}
          placeholder="What worked well? Any tips for others?"
        />
      </label>
      {error && <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>}
      <div className="mt-4 flex justify-end">
        <button className="btn-primary" disabled={loading}>
          {loading ? "Submitting…" : "Submit review"}
        </button>
      </div>
    </form>
  );
}
