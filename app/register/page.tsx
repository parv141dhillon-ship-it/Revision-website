"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const presetRole = useSearchParams().get("role") === "EDUCATOR" ? "EDUCATOR" : "STUDENT";
  const [form, setForm] = useState({ name: "", email: "", password: "", role: presetRole });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j?.error ?? "Could not create account.");
      setLoading(false);
      return;
    }
    await signIn("credentials", {
      email: form.email,
      password: form.password,
      redirect: false,
    });
    setLoading(false);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="container-page py-16">
      <div className="mx-auto max-w-md">
        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="mt-1 text-sm text-ink-500">It&apos;s free — no credit card required.</p>

        <form onSubmit={submit} className="card mt-6 p-6">
          <label>
            <span className="label">Name</span>
            <input className="input" required minLength={2} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </label>
          <label className="mt-4 block">
            <span className="label">Email</span>
            <input className="input" type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} autoComplete="email" />
          </label>
          <label className="mt-4 block">
            <span className="label">Password</span>
            <input className="input" type="password" required minLength={8} value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} autoComplete="new-password" />
          </label>

          <fieldset className="mt-4">
            <legend className="label">I am a…</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["STUDENT", "EDUCATOR"] as const).map((r) => {
                const active = form.role === r;
                return (
                  <button
                    type="button"
                    key={r}
                    onClick={() => setForm((f) => ({ ...f, role: r }))}
                    className={`rounded-xl border px-3 py-3 text-left text-sm transition ${
                      active ? "border-ink-900 bg-ink-900 text-white" : "border-ink-200 bg-white hover:bg-ink-50"
                    }`}
                    aria-pressed={active}
                  >
                    <span className="block font-medium capitalize">{r.toLowerCase()}</span>
                    <span className={`block text-xs ${active ? "text-white/80" : "text-ink-500"}`}>
                      {r === "STUDENT" ? "Browse and review resources" : "Upload, share, and curate content"}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {error && <p className="mt-3 text-sm text-red-600" role="alert">{error}</p>}

          <button className="btn-primary mt-5 w-full" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-ink-500">
          Already have an account?{" "}
          <Link href="/login" className="text-brand-700 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
