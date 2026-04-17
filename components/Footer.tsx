export function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="container-page flex flex-col items-center justify-between gap-4 py-8 text-sm text-ink-500 md:flex-row">
        <p>© {new Date().getFullYear()} Revisely. Built for learners.</p>
        <nav aria-label="Footer" className="flex gap-6">
          <a href="/browse" className="hover:text-ink-900">Browse</a>
          <a href="/about" className="hover:text-ink-900">About</a>
          <a href="/accessibility" className="hover:text-ink-900">Accessibility</a>
        </nav>
      </div>
    </footer>
  );
}
