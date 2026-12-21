import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import { Phone, Mail, MapPin, MessageCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { contact, site } from '@/content';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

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

function EnquiryForm() {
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
        const body = `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\n\n${message}`;
        window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      }
      setStatus('success');
      form.reset();
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--foreground))]">Your Name *</label>
          <input id="name" name="name" type="text" required placeholder="Enter your full name" className="w-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--primary))] transition-colors" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="phone" className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--foreground))]">Phone Number *</label>
          <input id="phone" name="phone" type="tel" required placeholder="e.g. +91 98765 43210" className="w-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--primary))] transition-colors" />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--foreground))]">Email Address *</label>
        <input id="email" name="email" type="email" required placeholder="your@email.com" className="w-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--primary))] transition-colors" />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="message" className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--foreground))]">Enquiry / Message *</label>
        <textarea id="message" name="message" rows={5} required placeholder="Tell us what you're looking for — type of property, location, budget, any questions..." className="w-full border border-[hsl(var(--border))] bg-[hsl(var(--background))] text-[hsl(var(--foreground))] placeholder:text-[hsl(var(--muted-foreground))] px-4 py-3 text-sm focus:outline-none focus:border-[hsl(var(--primary))] transition-colors resize-none" />
      </div>

      {status === 'error' && <p role="alert" className="text-red-600 text-sm font-medium">{errorMsg}</p>}

      <button type="submit" disabled={status === 'sending'} className="w-full bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase py-4 hover:bg-[hsl(var(--primary))]/90 transition-colors disabled:opacity-60">
        {status === 'sending' ? 'Sending…' : 'SEND ENQUIRY'}
      </button>

      {status === 'success' && (
        <p style={{ whiteSpace: 'pre-line' }} role="status" className="text-center text-sm font-medium text-green-700 bg-green-50 border border-green-200 px-4 py-3">
          {contact.success_message}
        </p>
      )}
    </form>
  );
}

export default function ContactPage() {
  return (
    <>
      <Helmet>
        <title>Contact Us — Kalki Foundations | Chennai Real Estate Enquiry</title>
        <meta name="description" content="Contact Kalki Foundations for property enquiries in Chennai. Call +91 9566363601 or 044 2238 1138. Email: kalkifoundationssales@gmail.com. Located in Gowrivakkam, Chennai." />
        <meta property="og:title" content="Contact Kalki Foundations" />
        <meta property="og:description" content="Get in touch with Kalki Foundations for real estate enquiries in Chennai. Call, WhatsApp or email us." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="bg-[hsl(var(--footer-bg))] pt-36 pb-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Reach Out</motion.p>
              <motion.h1 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-white uppercase leading-tight mb-4">{contact.hero.heading}</motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl max-w-2xl leading-relaxed">{contact.hero.subheading}</motion.p>
            </motion.div>
          </div>
        </section>

        {/* Contact + Form */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
              {/* Contact Details */}
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
                <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-3">Our Office</motion.p>
                <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight mb-8">{contact.contact_heading}</motion.h2>

                <motion.div variants={fadeUp} className="space-y-6">
                  <div className="flex gap-4 items-start">
                    <MapPin size={20} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
                    <div>
                      <p style={{ whiteSpace: 'pre-line' }} className="font-bold text-sm text-[hsl(var(--foreground))] uppercase tracking-wide mb-2">{site.name}</p>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{site.address_line1}</p>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm">{site.address_line2}</p>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm">{site.address_line3}</p>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm">{site.address_line4}</p>
                      <a href={site.maps_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[hsl(var(--primary))] text-xs font-bold tracking-wide uppercase mt-2 hover:underline">
                        View on Google Maps →
                      </a>
                    </div>
                  </div>

                  <div className="flex gap-4 items-start">
                    <Phone size={20} className="text-[hsl(var(--primary))] mt-0.5 shrink-0" />
                    <div className="flex flex-col gap-1">
                      <p className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--muted-foreground))] mb-1">Phone</p>
                      <a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className="text-[hsl(var(--foreground))] font-semibold hover:text-[hsl(var(--primary))] transition-colors">{site.phone_mobile} (Mobile)</a>
                      <a href={`tel:${site.phone_landline.replace(/\s/g, '')}`} className="text-[hsl(var(--foreground))] font-semibold hover:text-[hsl(var(--primary))] transition-colors">{site.phone_landline} (Landline)</a>
                    </div>
                  </div>

                  <div className="flex gap-4 items-center">
                    <Mail size={20} className="text-[hsl(var(--primary))] shrink-0" />
                    <div>
                      <p className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--muted-foreground))] mb-1">Email</p>
                      <a style={{ whiteSpace: 'pre-line' }} href={`mailto:${site.email}`} className="text-[hsl(var(--foreground))] font-semibold hover:text-[hsl(var(--primary))] transition-colors break-all">{site.email}</a>
                    </div>
                  </div>

                  <div className="flex gap-4 items-center">
                    <MessageCircle size={20} className="text-[hsl(var(--primary))] shrink-0" />
                    <div>
                      <p className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--muted-foreground))] mb-2">WhatsApp</p>
                      <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-6 py-2.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                        <MessageCircle size={14} /> WhatsApp Enquiry
                      </a>
                    </div>
                  </div>
                </motion.div>
              </motion.div>

              {/* Form */}
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.65, ease: 'easeOut' as const }}>
                <p className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-3">Send a Message</p>
                <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-3xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight mb-2">{contact.form_heading}</h2>
                <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm mb-8">{contact.form_subheading}</p>
                <EnquiryForm />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Google Maps Embed */}
        <section className="bg-[hsl(var(--muted))]">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-12">
            <h2 className="font-heading text-2xl font-bold text-[hsl(var(--foreground))] uppercase mb-6 text-center">Find Our Office</h2>
            <div className="w-full h-80 border border-[hsl(var(--border))] overflow-hidden">
              <iframe
                title="Kalki Foundations Office Location"
                src={`https://maps.google.com/maps?q=${site.maps_lat},${site.maps_lng}&z=15&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="text-center mt-4">
              <a href={site.maps_url} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-bold tracking-widest uppercase text-[hsl(var(--primary))] hover:underline">
                Open in Google Maps →
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

