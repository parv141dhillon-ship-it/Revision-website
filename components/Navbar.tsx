"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";

export function Navbar() {
  const { data: session, status } = useSession();
  const [open, setOpen] = useState(false);
  const role = (session?.user as { role?: string } | undefined)?.role;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-100 bg-white/80 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
          <span className="inline-block h-7 w-7 rounded-lg bg-ink-900" aria-hidden />
          <span>Revisely</span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <Link href="/browse" className="btn-ghost">Browse</Link>
          {(role === "EDUCATOR" || role === "ADMIN") && (
            <Link href="/upload" className="btn-ghost">Upload</Link>
          )}
          {status === "authenticated" ? (
            <>
              <Link href="/profile" className="btn-ghost">Profile</Link>
              <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-secondary">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Sign in</Link>
              <Link href="/register" className="btn-primary">Get started</Link>
            </>
          )}
        </nav>

        <button
          className="inline-flex items-center justify-center rounded-lg p-2 text-ink-700 md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {open ? <path d="M6 6l12 12M6 18L18 6" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-ink-100 bg-white md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            <Link href="/browse" className="btn-ghost justify-start" onClick={() => setOpen(false)}>Browse</Link>
            {(role === "EDUCATOR" || role === "ADMIN") && (
              <Link href="/upload" className="btn-ghost justify-start" onClick={() => setOpen(false)}>Upload</Link>
            )}
            {status === "authenticated" ? (
              <>
                <Link href="/profile" className="btn-ghost justify-start" onClick={() => setOpen(false)}>Profile</Link>
                <button onClick={() => signOut({ callbackUrl: "/" })} className="btn-secondary">Sign out</button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-ghost justify-start" onClick={() => setOpen(false)}>Sign in</Link>
                <Link href="/register" className="btn-primary" onClick={() => setOpen(false)}>Get started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
