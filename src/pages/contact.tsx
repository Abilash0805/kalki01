import { ArrowUpRight, Facebook, Instagram, MessageCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import PageHero from '@/components/motion/PageHero';
import { track } from '@/lib/track';
import { contact, home, projects, services, site } from '@/content';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

/** Accepts a Formspree form ID or its full endpoint URL; returns the bare ID, or null. */
function getFormspreeFormId(raw: string | undefined): string | null {
  const value = (raw ?? '').trim().replace(/^['"]|['"]$/g, '').replace(/\/+$/, '');
  if (!value) return null;
  const id = value.includes('/') ? value.slice(value.lastIndexOf('/') + 1) : value;
  if (/^[A-Za-z0-9]+$/.test(id)) return id;
  console.error('[contact] VITE_FORMSPREE_FORM_ID is not a valid Formspree form ID:', raw);
  return null;
}

/** What an enquiry can be about: our projects first, then our services. */
const interests = [...projects.items.map((p) => p.name), ...home.services.items.map((s) => s.title), ...services.items.map((s) => s.title)]
  .filter((v, i, all) => all.indexOf(v) === i);

function EnquiryForm() {
  // Links elsewhere on the site pass ?interest=… so the visitor's choice is already filled in.
  const [params] = useSearchParams();
  const asked = params.get('interest') ?? '';
  const [interest, setInterest] = useState('');
  useEffect(() => setInterest(interests.includes(asked) ? asked : ''), [asked]); // after the page is taken over from the built HTML, which has no choice in it
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (formData.get('_gotcha')) return;

    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const phone = String(formData.get('phone') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    setStatus('sending');
    setErrorMsg('');

    try {
      // Enquiries are sent to Formspree (https://formspree.io), which emails them
      // to the address set on the Formspree form. Configure with
      // VITE_FORMSPREE_FORM_ID: the form ID (e.g. xyzabcde) or the whole
      // endpoint (https://formspree.io/f/xyzabcde) both work.
      // Without it, the visitor's email app opens with the enquiry pre-filled.
      const formId = getFormspreeFormId(import.meta.env.VITE_FORMSPREE_FORM_ID);
      const subject = 'Property Enquiry — Kalki Foundations';
      if (formId) {
        let res: Response;
        try {
          res = await fetch(`https://formspree.io/f/${formId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({
              _subject: subject,
              name,
              email,
              phone,
              interest: interest || 'Not specified',
              message: message || 'New property enquiry',
            }),
          });
        } catch {
          // Network failure, offline, or the request was blocked (e.g. by an ad blocker).
          throw new Error(`We couldn't send your enquiry right now. Please try again, or email us at ${site.email} or call ${site.phone_mobile}.`);
        }
        if (!res.ok) {
          const json: { errors?: { message?: string }[]; error?: string } = await res.json().catch(() => ({}));
          const detail = json.errors?.map((e) => e.message).filter(Boolean).join(' ') || json.error;
          console.error('[contact] Formspree rejected the submission', res.status, json);
          throw new Error(detail || `We couldn't send your enquiry right now. Please email us at ${site.email}.`);
        }
      } else {
        const body = `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nInterested in: ${interest || 'Not specified'}\n\n${message}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }
      track('generate_lead', { interest: interest || 'Not specified' });
      setStatus('success');
      form.reset();
      setInterest('');
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  const label = 'block font-medium text-ink mb-2';
  return (
    <form onSubmit={handleSubmit} className="grid gap-6">
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
      <div>
        <label htmlFor="interest" className={label}>I'm interested in</label>
        <select id="interest" name="interest" value={interest} onChange={(e) => setInterest(e.target.value)} className="kf-field h-[3.4rem]">
          <option value="">Not sure yet</option>
          {interests.map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
      </div>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className={label}>Your name</label>
          <input id="name" name="name" type="text" required autoComplete="name" placeholder="Enter your full name" className="kf-field" />
        </div>
        <div>
          <label htmlFor="phone" className={label}>Phone number</label>
          <input id="phone" name="phone" type="tel" required autoComplete="tel" placeholder="e.g. +91 98765 43210" className="kf-field" />
        </div>
      </div>
      <div>
        <label htmlFor="email" className={label}>Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email" placeholder="your@email.com" className="kf-field" />
      </div>
      <div>
        <label htmlFor="message" className={label}>Your message</label>
        <textarea id="message" name="message" rows={5} required placeholder="Preferred location, budget, any questions" className="kf-field" />
      </div>

      {status === 'error' && <p role="alert" className="text-red-700 font-medium">{errorMsg}</p>}
      <p className="text-ink/70">We use these details only to answer your enquiry. See our <Link to="/privacy" className="text-ink underline underline-offset-4">privacy policy</Link>.</p>
      <button type="submit" disabled={status === 'sending'} className="kf-btn kf-btn-ink justify-self-start disabled:opacity-60">
        {status === 'sending' ? 'Sending…' : 'Send enquiry'} <ArrowUpRight size={18} className="kf-arrow" />
      </button>
      {status === 'success' && <p role="status" className="rounded-xl bg-cream px-5 py-4 font-medium text-ink">{contact.success_message}</p>}
    </form>
  );
}

export default function ContactPage() {
  const big = 'kf-link kf-h3 text-ink tabular-nums';
  return (
    <>

      <main>
        <PageHero heading={contact.hero.heading} subheading={contact.hero.subheading} scene="pin" />

        <section className="kf-gutter kf-section grid gap-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
          <div>
            <h2 className="kf-h2 text-ink mb-8">{contact.contact_heading}</h2>
            <ul className="space-y-3">
              <li><a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className={big}>{site.phone_mobile}</a></li>
              <li><a href={`tel:${site.phone_landline.replace(/\s/g, '')}`} className={big}>{site.phone_landline}</a></li>
            </ul>
            <a href={`mailto:${site.email}`} className="inline-block mt-6 text-lg text-ink break-all hover:text-ochre transition-colors">{site.email}</a>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-gold"><MessageCircle size={18} /> {contact.whatsapp_label}</a>
              <a href={site.instagram_url} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-line-dark"><Instagram size={18} /> Instagram</a>
              {site.facebook_url && <a href={site.facebook_url} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-line-dark"><Facebook size={18} /> Facebook</a>}
            </div>
            <h3 className="font-semibold text-ink text-lg mt-12 mb-2">Our office</h3>
            <address className="not-italic text-lg text-ink/75 leading-relaxed">
              {site.address_line1}<br />{site.address_line2}<br />{site.address_line3}<br />{site.address_line4}
            </address>
          </div>
          <div>
            <h2 className="kf-h2 text-ink mb-3">{contact.form_heading}</h2>
            <p className="text-lg text-ink/70 mb-9">{contact.form_subheading}</p>
            <EnquiryForm />
          </div>
        </section>

        <section className="kf-gutter pb-20 md:pb-32">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <h2 className="kf-h3 text-ink">Find our office</h2>
            <a href={site.maps_url} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-line-dark">Open in Google Maps <ArrowUpRight size={18} className="kf-arrow" /></a>
          </div>
          <iframe
            title="Kalki Foundations office location"
            src={`https://maps.google.com/maps?q=${site.maps_lat},${site.maps_lng}&z=15&output=embed`}
            className="block w-full h-[26rem] rounded-3xl border-0 bg-cream"
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </section>
      </main>
    </>
  );
}
