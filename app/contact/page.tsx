import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { ContactForm } from "@/components/ContactForm";
import { site, whatsappHref } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: "Start a project with Gloma International.", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  const c = site.contact;
  const rows = [
    c.email && { k: "Email", v: c.email, href: `mailto:${c.email}` },
    c.phone && { k: "Phone", v: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    c.office && { k: "Office phone", v: c.office, href: `tel:${c.office.replace(/\s/g, "")}` },
    whatsappHref && { k: "WhatsApp", v: "Message us", href: whatsappHref },
    c.address && { k: "Office", v: c.address, href: c.mapUrl || "" },
  ].filter(Boolean) as { k: string; v: string; href: string }[];
  return (
    <>
      <PageHead eyebrow="Contact" title="Let's build something extraordinary." lead="Tell us a little about your business and what you'd like to achieve. The more context you share, the more useful our first reply will be." />
      <section className="wrap section two-col" style={{ paddingTop: 0 }}>
        <div style={{ display: "grid", gap: "2rem", alignContent: "start" }}>
          <p className="eyebrow">Project enquiry</p>
          {rows.length > 0 && (
            <div className="cs-meta">
              {rows.map((r) => (
                <div key={r.k}><span className="mono t-muted">{r.k}</span>{r.href ? <a className="ulink" href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer">{r.v}</a> : <span>{r.v}</span>}</div>
              ))}
            </div>
          )}
          {site.social.length > 0 && <div className="chips">{site.social.map((s) => <a key={s.href} className="chip" href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>)}</div>}
        </div>
        <ContactForm />
      </section>
    </>
  );
}
