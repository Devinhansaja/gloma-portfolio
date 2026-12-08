import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="wrap page-head" style={{ minHeight: "80svh", display: "flex", flexDirection: "column", justifyContent: "end", gap: "2rem" }}>
      <p className="eyebrow">Error 404</p>
      <h1 className="t-display">This page has moved on.</h1>
      <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        <Button href="/">Back home</Button>
        <Button href="/work" variant="ghost">See our work</Button>
      </div>
    </section>
  );
}
