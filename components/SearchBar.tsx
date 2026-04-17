"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const SUBJECTS = ["", "Mathematics", "Physics", "Chemistry", "Biology", "English", "History", "Geography", "Computer Science", "Economics"];
const LEVELS = ["", "GCSE", "A-Level", "IB", "Undergraduate", "Other"];
const TYPES = ["", "notes", "worksheet", "video", "flashcards", "pastpaper", "other"];

export function SearchBar({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [subject, setSubject] = useState(params.get("subject") ?? "");
  const [level, setLevel] = useState(params.get("level") ?? "");
  const [type, setType] = useState(params.get("type") ?? "");

  useEffect(() => {
    setQ(params.get("q") ?? "");
    setSubject(params.get("subject") ?? "");
    setLevel(params.get("level") ?? "");
    setType(params.get("type") ?? "");
  }, [params]);

  function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (subject) sp.set("subject", subject);
    if (level) sp.set("level", level);
    if (type) sp.set("type", type);
    router.push(`/browse${sp.toString() ? `?${sp.toString()}` : ""}`);
  }

  return (
    <form onSubmit={submit} className={compact ? "" : "card p-3 sm:p-4"}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search</span>
          <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            placeholder="Search topics, titles, tags…"
            className="input pl-10"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search revision resources"
          />
        </label>
        <button type="submit" className="btn-primary sm:w-auto">Search</button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <select className="input" value={subject} onChange={(e) => setSubject(e.target.value)} aria-label="Subject">
          {SUBJECTS.map((s) => <option key={s} value={s}>{s || "All subjects"}</option>)}
        </select>
        <select className="input" value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Level">
          {LEVELS.map((s) => <option key={s} value={s}>{s || "All levels"}</option>)}
        </select>
        <select className="input capitalize" value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
          {TYPES.map((s) => <option key={s} value={s}>{s || "All types"}</option>)}
        </select>
      </div>
    </form>
  );
}
