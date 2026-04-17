import Link from "next/link";
import { RatingStars } from "./RatingStars";

export interface ResourceCardData {
  id: string;
  title: string;
  description: string;
  subject: string;
  level: string;
  type: string;
  tags: string;
  uploader: { id: string; name: string };
  ratingAvg: number;
  ratingCount: number;
}

export function ResourceCard({ r }: { r: ResourceCardData }) {
  const tags = r.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3);
  return (
    <Link
      href={`/resources/${r.id}`}
      className="card group block p-5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-center gap-2 text-xs text-ink-500">
        <span className="chip capitalize">{r.type}</span>
        <span>•</span>
        <span>{r.subject}</span>
        <span>•</span>
        <span>{r.level}</span>
      </div>
      <h3 className="mt-2 text-lg font-semibold tracking-tight text-ink-900 group-hover:text-brand-700">
        {r.title}
      </h3>
      <p className="mt-1 line-clamp-2 text-sm text-ink-500">{r.description}</p>
      <div className="mt-4 flex items-center justify-between">
        <RatingStars value={r.ratingAvg} count={r.ratingCount} size="sm" />
        <span className="text-xs text-ink-500">by {r.uploader.name}</span>
      </div>
      {tags.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {tags.map((t) => (
            <span key={t} className="chip">#{t}</span>
          ))}
        </div>
      )}
    </Link>
  );
}
