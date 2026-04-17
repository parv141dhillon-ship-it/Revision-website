"use client";

import { useState } from "react";

interface Props {
  value: number;
  count?: number;
  onChange?: (v: number) => void;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  label?: string;
}

export function RatingStars({ value, count, onChange, size = "md", readOnly = true, label }: Props) {
  const [hover, setHover] = useState<number | null>(null);
  const display = hover ?? value;
  const sizes = { sm: "h-3.5 w-3.5", md: "h-4 w-4", lg: "h-6 w-6" }[size];

  return (
    <div className="inline-flex items-center gap-2">
      <div
        role={readOnly ? "img" : "radiogroup"}
        aria-label={label ?? `Rating ${value.toFixed(1)} of 5`}
        className="inline-flex items-center"
      >
        {[1, 2, 3, 4, 5].map((i) => {
          const active = i <= Math.round(display);
          const Star = (
            <svg
              viewBox="0 0 24 24"
              className={`${sizes} ${active ? "text-amber-400" : "text-ink-200"}`}
              fill="currentColor"
              aria-hidden
            >
              <path d="M12 17.3 6.16 20.6l1.57-6.72L2.6 9.4l6.86-.59L12 2.5l2.54 6.31 6.86.59-5.13 4.48 1.57 6.72z" />
            </svg>
          );
          if (readOnly) return <span key={i}>{Star}</span>;
          return (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={value === i}
              aria-label={`${i} star${i > 1 ? "s" : ""}`}
              className="rounded p-0.5"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              onClick={() => onChange?.(i)}
            >
              {Star}
            </button>
          );
        })}
      </div>
      {typeof count === "number" && (
        <span className="text-xs text-ink-500">
          {value.toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
}
