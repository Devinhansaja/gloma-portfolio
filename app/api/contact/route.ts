import { NextResponse } from "next/server";

/**
 * Contact endpoint. Forwards validated enquiries as JSON to CONTACT_WEBHOOK_URL
 * (Zapier/Make/n8n/Slack/CRM). Without that variable it answers 503 honestly
 * rather than pretending the message was delivered.
 */
const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid request." }, { status: 400 }); }

  if (clip(body.website, 200)) return NextResponse.json({ ok: true }); // honeypot: silently drop bots

  const data = {
    name: clip(body.name, 120),
    email: clip(body.email, 200),
    company: clip(body.company, 160),
    phone: clip(body.phone, 40),
    budget: clip(body.budget, 40),
    services: Array.isArray(body.services) ? body.services.slice(0, 10).map((s) => clip(s, 80)) : [],
    message: clip(body.message, 5000),
    receivedAt: new Date().toISOString(),
    source: "gloma-website",
  };
  if (data.name.length < 2 || !isEmail(data.email) || data.message.length < 20) {
    return NextResponse.json({ error: "Please check the highlighted fields and try again." }, { status: 422 });
  }

  const url = process.env.CONTACT_WEBHOOK_URL;
  if (!url) {
    return NextResponse.json({ error: "Online enquiries are not connected yet, so your message was not sent." }, { status: 503 });
  }
  try {
    const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error(String(r.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "We couldn't deliver your message just now. Please try again shortly." }, { status: 502 });
  }
}
