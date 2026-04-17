export const metadata = { title: "About — Revisely" };

export default function AboutPage() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">About Revisely</h1>
        <p className="mt-4 text-ink-700">
          Revisely is a calm, accessible home for revision resources. Students can search and
          study high-quality notes, worksheets, past papers and more — every resource is rated
          and reviewed by the community so the best material rises to the top.
        </p>
        <h2 className="mt-8 text-xl font-semibold">Why we built it</h2>
        <p className="mt-2 text-ink-700">
          Revision content is scattered across the web. We wanted a single, clean place where
          trusted educators can share and learners can discover — without noise or dark patterns.
        </p>
        <h2 className="mt-8 text-xl font-semibold">Scaling</h2>
        <p className="mt-2 text-ink-700">
          Revisely is built on Next.js with a Prisma-backed database. The schema and API layer
          are designed to swap SQLite for PostgreSQL, add a full-text search provider, and
          introduce file uploads to S3-compatible storage without rewriting the UI.
        </p>
      </div>
    </div>
  );
}
