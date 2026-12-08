import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", description: `How ${site.legalName} handles personal information.`, alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <>
      <PageHead eyebrow="Legal" title="Privacy policy" />
      <section className="wrap section two-col" style={{ paddingTop: 0 }}>
        <p className="mono t-muted">Template — review with legal counsel before publishing</p>
        <div className="prose">
          <h2>Who we are</h2>
          <p>This website is operated by {site.legalName}. {site.contact.email ? `You can contact us at ${site.contact.email}.` : "Contact details are listed on our contact page."}</p>
          <h2>What we collect</h2>
          <p>When you submit our enquiry form we collect the details you provide: your name, email address, and optionally your company, phone number, budget range, services of interest and message.</p>
          <h2>How we use it</h2>
          <p>We use this information only to respond to your enquiry and, if we work together, to manage that relationship. We do not sell your personal information.</p>
          <h2>Cookies and analytics</h2>
          <p>This website does not set advertising cookies. A session flag is stored in your browser so the introduction animation only plays once per visit. If analytics are added in future, this policy will be updated.</p>
          <h2>Facebook videos and posts</h2>
          <p>Some of our work is shown using Facebook&apos;s embedded player. Nothing is loaded from Facebook when a page first opens. Facebook videos load and play muted when you scroll them into view (or when you press play, if your device is set to reduce motion), and Facebook posts load when you press on them. When this happens, Facebook (Meta Platforms) may set cookies and receive information such as your IP address and browser details, as described in Facebook&apos;s own privacy and cookie policies.</p>
          <h2>Retention</h2>
          <p>We keep enquiry information only for as long as needed to respond and for legitimate business records.</p>
          <h2>Your rights</h2>
          <p>You can ask us to access, correct or delete the personal information we hold about you by contacting us.</p>
        </div>
      </section>
    </>
  );
}
