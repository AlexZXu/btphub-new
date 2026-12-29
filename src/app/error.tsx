"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="notice" style={{ padding: 40 }}>
      <h1>Something broke on our side</h1>
      <p>Nothing you did. Try again, and if it keeps happening, write to us from the contact page.</p>
      <button className="btn-action" onClick={reset}>Try again</button>
    </div>
  );
}
