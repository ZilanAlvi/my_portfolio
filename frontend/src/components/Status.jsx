// Loading / error states. The free Render instance sleeps after inactivity,
// so the first request can be slow: say so instead of showing a blank page.
export function Loading({ slow }) {
  return (
    <div className="status">
      <div className="spinner" aria-hidden="true" />
      <p>{slow ? "Waking up the server (free hosting sleeps when idle). This can take up to a minute…" : "Loading…"}</p>
    </div>
  );
}

export function ErrorState({ error }) {
  return (
    <div className="status">
      <p className="status__title">Something went wrong.</p>
      <p>{error?.status === 404 ? "This page does not exist." : "The content could not be loaded. Please refresh the page."}</p>
    </div>
  );
}

export function SectionHeader({ eyebrow, title, intro }) {
  return (
    <div className="section__header">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className="section__title">{title}</h2>
      {intro && <p className="section__intro">{intro}</p>}
    </div>
  );
}
