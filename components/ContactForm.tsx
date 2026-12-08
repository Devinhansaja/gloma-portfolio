"use client";
import { useState, type FormEvent } from "react";
import { services } from "@/lib/content";
import { site } from "@/lib/site";
import { Arrow } from "./ui/Arrow";

type Errors = Partial<Record<"name" | "email" | "message", string>>;
const budgets = ["Under $5k", "$5k–$15k", "$15k–$50k", "$50k+", "Not sure yet"];

export function ContactForm() {
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "ok" | "error"; msg?: string }>({ kind: "idle" });

  const validate = (fd: FormData): Errors => {
    const e: Errors = {};
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (name.length < 2) e.name = "Please tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Please enter a valid email address.";
    if (message.length < 20) e.message = "A sentence or two (20+ characters) helps us reply usefully.";
    return e;
  };

  const submit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    const fd = new FormData(form);
    const e = validate(fd);
    setErrors(e);
    if (Object.keys(e).length) {
      (form.querySelector(`[name="${Object.keys(e)[0]}"]`) as HTMLElement | null)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fd.entries()), services: fd.getAll("services") }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setStatus({ kind: "ok", msg: "Thank you — your enquiry has been sent. We'll be in touch shortly." });
      form.reset();
    } catch (err) {
      const fallback = site.contact.email ? ` You can also email us at ${site.contact.email}.` : "";
      setStatus({ kind: "error", msg: (err as Error).message + fallback });
    }
  };

  return (
    <form className="form" onSubmit={submit} noValidate aria-describedby="form-status">
      <div className="field field--full">
        <span className="mono t-muted" id="svc-legend">What can we help with?</span>
        <div className="opts" role="group" aria-labelledby="svc-legend">
          {services.map((s) => (
            <label key={s.slug} className="opt"><input type="checkbox" name="services" value={s.title} /><span>{s.title}</span></label>
          ))}
        </div>
      </div>
      <div className="field" data-error={!!errors.name}>
        <label htmlFor="f-name">Name *</label>
        <input id="f-name" name="name" autoComplete="name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? "e-name" : undefined} />
        {errors.name && <span className="err" id="e-name">{errors.name}</span>}
      </div>
      <div className="field" data-error={!!errors.email}>
        <label htmlFor="f-email">Email *</label>
        <input id="f-email" name="email" type="email" autoComplete="email" required aria-invalid={!!errors.email} aria-describedby={errors.email ? "e-email" : undefined} />
        {errors.email && <span className="err" id="e-email">{errors.email}</span>}
      </div>
      <div className="field">
        <label htmlFor="f-company">Company</label>
        <input id="f-company" name="company" autoComplete="organization" />
      </div>
      <div className="field">
        <label htmlFor="f-phone">Phone / WhatsApp</label>
        <input id="f-phone" name="phone" type="tel" autoComplete="tel" />
      </div>
      <div className="field field--full">
        <span className="mono t-muted" id="budget-legend">Budget</span>
        <div className="opts" role="radiogroup" aria-labelledby="budget-legend">
          {budgets.map((b) => <label key={b} className="opt"><input type="radio" name="budget" value={b} /><span>{b}</span></label>)}
        </div>
      </div>
      <div className="field field--full" data-error={!!errors.message}>
        <label htmlFor="f-message">Tell us about your project *</label>
        <textarea id="f-message" name="message" required aria-invalid={!!errors.message} aria-describedby={errors.message ? "e-message" : undefined} />
        {errors.message && <span className="err" id="e-message">{errors.message}</span>}
      </div>
      {/* honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" style={{ position: "absolute", left: "-9999px" }} aria-hidden="true" />
      <div className="field--full">
        <button type="submit" className="btn btn--lg" disabled={status.kind === "sending"}>
          <span className="btn-label"><span>{status.kind === "sending" ? "Sending…" : "Send enquiry"}</span><span aria-hidden="true">{status.kind === "sending" ? "Sending…" : "Send enquiry"}</span></span>
          <Arrow />
        </button>
      </div>
      <div id="form-status" role="status" aria-live="polite" style={{ gridColumn: "1 / -1" }}>
        {(status.kind === "ok" || status.kind === "error") && <p className="form-status" data-kind={status.kind}>{status.msg}</p>}
      </div>
    </form>
  );
}
