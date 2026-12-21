import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import PageHero from '@/components/motion/PageHero';
import Reveal3D from '@/components/motion/Reveal3D';
import TiltCard from '@/components/motion/TiltCard';
import Magnetic from '@/components/motion/Magnetic';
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
        <PageHero eyebrow="What We Offer" heading={services.hero.heading} subheading={services.hero.subheading} />

        {/* Services Grid */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {services.items.map((svc, i) => (
                <Reveal3D key={svc.id} offset={(i % 2) * 0.5} axis={i % 2 ? 'y' : 'x'}>
                  <TiltCard max={6} className="group overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--card))] transition-colors duration-500 hover:border-[hsl(var(--primary))]">
                    <div className="relative overflow-hidden h-64">
                      <img src={mediaUrl(svc.image_slot)} alt={svc.title} className="w-full h-full object-cover scale-110 transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100" loading="lazy" width={700} height={450} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                      <span className="absolute bottom-4 left-6 font-heading text-6xl font-bold text-white/25 leading-none">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <div className="p-8" style={{ transform: 'translateZ(40px)' }}>
                      <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-5 transition-all duration-700 group-hover:w-20" />
                      <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-xl font-bold text-[hsl(var(--foreground))] uppercase mb-3">{svc.title}</h2>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed mb-6">{svc.description}</p>
                      <Link to="/contact" className="group/btn relative inline-flex overflow-hidden px-6 py-2.5 border border-[hsl(var(--primary))] text-[hsl(var(--primary))] font-bold text-xs tracking-widest uppercase">
                        <span className="absolute inset-0 bg-[hsl(var(--primary))] translate-y-full group-hover/btn:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                        <span className="relative group-hover/btn:text-[hsl(var(--primary-foreground))] transition-colors duration-500">Enquire Now</span>
                      </Link>
                    </div>
                  </TiltCard>
                </Reveal3D>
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
                <Magnetic>
                <Link to="/contact" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us
                </Link>
                </Magnetic>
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

