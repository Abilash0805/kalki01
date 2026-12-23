import type { ReactNode } from 'react';
import { site } from '@/content';

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-ink/15 py-8">
      <h2 className="kf-h3 !text-2xl text-ink mb-3">{title}</h2>
      <div className="space-y-4 text-lg leading-relaxed text-ink/75">{children}</div>
    </section>
  );
}

/** Describes what this site really does. Update it when a service is added or removed. */
export default function PrivacyPage() {
  const mail = <a href={`mailto:${site.email}`} className="text-ink underline underline-offset-4 [overflow-wrap:anywhere]">{site.email}</a>;
  return (
    <main>
      <div className="bg-umber text-white">
        <div className="kf-gutter pt-40 pb-16 md:pt-48 md:pb-20">
          <h1 className="kf-display !text-[clamp(2.5rem,5.4vw,5.25rem)] mb-5">Privacy policy</h1>
          <p className="text-lg text-white/80 max-w-2xl">How Kalki Foundations handles the details you share through this website. Last updated 23 December 2026.</p>
        </div>
      </div>
      <div className="kf-gutter kf-section">
        <div className="max-w-3xl">
          <Part title="What you give us">
            <p>When you send an enquiry we receive your name, phone number, email address, the project or service you are interested in, and your message. If you call, email or WhatsApp us, we receive the details you share there.</p>
          </Part>
          <Part title="What we use it for">
            <p>We use these details to answer your enquiry about our plots, villas, construction and other services.</p>
          </Part>
          <Part title="Services that help run this site">
            <ul className="list-disc space-y-2 pl-5">
              <li>Formspree delivers the enquiry form to our email.</li>
              <li>Vercel hosts the website and handles technical details such as your IP address to deliver and protect it.</li>
              <li>Vercel Web Analytics counts visits and shows us which pages are read. It uses no cookies, and what it uses to tell visitors apart is discarded after 24 hours.</li>
              <li>Google Maps shows our office on the contact page, and Google may set its own cookies there.</li>
              <li>WhatsApp, Instagram and Facebook open only when you choose their links, under their own privacy policies.</li>
              {site.ga4_id && <li>Google Analytics counts visits and enquiries, only if you accept it in the cookie message.</li>}
            </ul>
          </Part>
          <Part title="What is stored in your browser">
            <p>We remember whether you turned the music off{site.ga4_id ? ', and your answer to the cookie message' : ''}. We do not use advertising cookies.</p>
            {site.ga4_id && <button type="button" onClick={() => window.revokeAnalyticsConsent?.()} className="kf-btn kf-btn-line-dark">Change my cookie choice</button>}
          </Part>
          <Part title="Your choices">
            <p>You can ask us to show you, correct or delete the details you have sent us. Email {mail} or call {site.phone_mobile}.</p>
          </Part>
          <Part title="Who we are">
            <p>{site.name}, {site.address_line1} {site.address_line2} {site.address_line3} {site.address_line4}</p>
          </Part>
        </div>
      </div>
    </main>
  );
}
