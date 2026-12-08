"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="wrap page-head" style={{ minHeight: "70svh" }}>
      <p className="eyebrow">Something went wrong</p>
      <h1 className="t-h1" style={{ margin: "1.5rem 0 2rem" }}>We hit an unexpected problem.</h1>
      <button className="btn" onClick={reset}><span className="btn-label"><span>Try again</span><span aria-hidden="true">Try again</span></span></button>
    </section>
  );
}
