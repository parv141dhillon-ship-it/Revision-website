export const metadata = { title: "Accessibility — Revisely" };

export default function AccessibilityPage() {
  return (
    <div className="container-page py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight">Accessibility</h1>
        <p className="mt-4 text-ink-700">
          Revisely is designed to meet WCAG 2.2 AA where practical. We aim for clear focus states,
          keyboard-operable controls, semantic landmarks, and sufficient colour contrast.
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-ink-700">
          <li>Skip-to-content link on every page</li>
          <li>Labelled form fields and ARIA roles for ratings</li>
          <li>Responsive layout down to 320px viewports</li>
          <li>Dark text on light backgrounds with high contrast</li>
          <li>Prefers-reduced-motion respected by default</li>
        </ul>
        <p className="mt-6 text-ink-500">
          Found a barrier? Tell us — we treat accessibility bugs as top priority.
        </p>
      </div>
    </div>
  );
}
