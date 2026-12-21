import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { services, site } from '@/content';
import { mediaUrl } from '@/lib/media';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

export default function ServicesPage() {
  return (
    <>
      <Helmet>
        <title>Our Services — Kalki Foundations | Residential Plots, Construction, Land Development Chennai</title>
        <meta name="description" content="Kalki Foundations offers residential plots, CMDA/DTCP approved plots, residential construction, land development, joint ventures and real estate consultation in Chennai." />
        <meta property="og:title" content="Our Services — Kalki Foundations" />
        <meta property="og:description" content="Comprehensive real estate and construction services in Chennai — plots, construction, land development and more." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="bg-[hsl(var(--footer-bg))] pt-36 pb-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">What We Offer</motion.p>
              <motion.h1 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-5xl md:text-6xl font-bold text-white uppercase leading-tight mb-4">{services.hero.heading}</motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl max-w-2xl leading-relaxed">{services.hero.subheading}</motion.p>
            </motion.div>
          </div>
        </section>

        {/* Services Grid */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {services.items.map((svc, i) => (
                <motion.div
                  key={svc.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.65, delay: (i % 2) * 0.1, ease: 'easeOut' as const }}
                  className="group overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--card))]"
                >
                  <div className="overflow-hidden h-56">
                    <img src={mediaUrl(svc.image_slot)} alt={svc.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" width={700} height={450} />
                  </div>
                  <div className="p-8">
                    <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-5" />
                    <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-xl font-bold text-[hsl(var(--foreground))] uppercase mb-3">{svc.title}</h2>
                    <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed mb-6">{svc.description}</p>
                    <Link to="/contact" className="inline-block px-6 py-2.5 border border-[hsl(var(--primary))] text-[hsl(var(--primary))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-all duration-200">
                      Enquire Now
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[hsl(var(--footer-bg))] py-20">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white uppercase leading-tight mb-4">{services.cta.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/60 text-lg mb-8">{services.cta.subheading}</motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
                <Link to="/contact" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us
                </Link>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 border border-white/40 text-white font-bold text-xs tracking-widest uppercase hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-colors">
                  WhatsApp Enquiry
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}

