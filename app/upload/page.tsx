"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const TYPES = ["notes", "worksheet", "video", "flashcards", "pastpaper", "other"];
const LEVELS = ["GCSE", "A-Level", "IB", "Undergraduate", "Other"];

export default function UploadPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const role = (session?.user as { role?: string } | undefined)?.role;

  const [form, setForm] = useState({
    title: "",
    description: "",
    subject: "",
    level: "GCSE",
    type: "notes",
    tags: "",
    url: "",
    body: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?next=/upload");
  }, [status, router]);

  if (status === "loading") {
    return <div className="container-page py-16 text-ink-500">Loading…</div>;
  }
  if (status === "authenticated" && role !== "EDUCATOR" && role !== "ADMIN") {
    return (
      <div className="container-page py-16">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <h1 className="text-xl font-semibold">Educator account required</h1>
          <p className="mt-2 text-sm text-ink-500">
            Uploading is limited to educators to protect quality. Contact an admin to upgrade your
            account, or{" "}
            <Link href="/register?role=EDUCATOR" className="text-brand-700 hover:underline">
              register as an educator
            </Link>
            .
          </p>
        </div>
      </div>
    );
  }

  function update<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.url && !form.body) {
      setError("Please provide a link or paste content.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/resources", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error ?? "Could not save resource.");
      return;
    }
    const data = await res.json();
    router.push(`/resources/${data.id}`);
  }

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Upload a resource</h1>
        <p className="mt-1 text-sm text-ink-500">Share materials to help students learn better.</p>

        <form onSubmit={submit} className="card mt-6 p-6">
          <div className="grid grid-cols-1 gap-4">
            <label>
              <span className="label">Title</span>
              <input className="input" required minLength={3} maxLength={160} value={form.title} onChange={(e) => update("title", e.target.value)} />
            </label>

            <label>
              <span className="label">Description</span>
              <textarea className="input min-h-[96px]" required minLength={10} maxLength={2000} value={form.description} onChange={(e) => update("description", e.target.value)} />
            </label>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <label>
                <span className="label">Subject</span>
                <input className="input" required value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder="e.g. Physics" />
              </label>
              <label>
                <span className="label">Level</span>
                <select className="input" value={form.level} onChange={(e) => update("level", e.target.value)}>
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </label>
              <label>
                <span className="label">Type</span>
                <select className="input capitalize" value={form.type} onChange={(e) => update("type", e.target.value)}>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>
            </div>

            <label>
              <span className="label">Tags</span>
              <input className="input" value={form.tags} onChange={(e) => update("tags", e.target.value)} placeholder="comma, separated, tags" />
            </label>

            <label>
              <span className="label">Link (optional)</span>
              <input className="input" type="url" value={form.url} onChange={(e) => update("url", e.target.value)} placeholder="https://…" />
            </label>

            <label>
              <span className="label">Or paste content (optional)</span>
              <textarea className="input min-h-[160px]" value={form.body} onChange={(e) => update("body", e.target.value)} placeholder="Notes, summary, or full text" />
            </label>
          </div>

          {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}

          <div className="mt-6 flex items-center justify-end gap-2">
            <Link href="/browse" className="btn-secondary">Cancel</Link>
            <button className="btn-primary" disabled={loading}>
              {loading ? "Publishing…" : "Publish"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
