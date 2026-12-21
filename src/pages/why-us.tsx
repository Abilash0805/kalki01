import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Shield, Heart, Star, CheckCircle, Users, Handshake } from 'lucide-react';
import { whyus, site } from '@/content';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

const icons = [<Shield size={32} />, <Heart size={32} />, <Star size={32} />, <CheckCircle size={32} />, <Users size={32} />, <Handshake size={32} />];

export default function WhyUsPage() {
  return (
    <>
      <Helmet>
        <title>Why Choose Kalki Foundations | Transparent Real Estate in Chennai</title>
        <meta name="description" content="Discover why customers choose Kalki Foundations — transparent dealings, quality commitment, reliable service and professional guidance in Chennai real estate." />
        <meta property="og:title" content="Why Choose Kalki Foundations" />
        <meta property="og:description" content="Transparent dealings, quality commitment, reliable service and professional guidance in Chennai real estate." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="bg-[hsl(var(--footer-bg))] pt-36 pb-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Our Commitment</motion.p>
              <motion.h1 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-5xl md:text-6xl font-bold text-white uppercase leading-tight mb-4">{whyus.hero.heading}</motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl max-w-2xl leading-relaxed">{whyus.hero.subheading}</motion.p>
            </motion.div>
          </div>
        </section>

        {/* Intro */}
        <section className="bg-[hsl(var(--background))] py-16">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
            <motion.p style={{ whiteSpace: 'pre-line' }} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.65, ease: 'easeOut' as const }} className="text-[hsl(var(--muted-foreground))] text-xl leading-relaxed">
              {whyus.intro}
            </motion.p>
          </div>
        </section>

        {/* Reasons */}
        <section className="bg-[hsl(var(--muted))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {whyus.reasons.map((r, i) => (
                <motion.div
                  key={r.id}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ duration: 0.65, delay: (i % 3) * 0.1, ease: 'easeOut' as const }}
                  className="bg-[hsl(var(--background))] p-8 border border-[hsl(var(--border))]"
                >
                  <div className="text-[hsl(var(--primary))] mb-5">{icons[i]}</div>
                  <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-lg font-bold text-[hsl(var(--foreground))] uppercase mb-3">{r.title}</h2>
                  <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{r.detail}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[hsl(var(--footer-bg))] py-20">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white uppercase leading-tight mb-4">{whyus.cta.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/60 text-lg mb-8">{whyus.cta.subheading}</motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
                <Link to="/contact" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us
                </Link>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 border border-white/40 text-white font-bold text-xs tracking-widest uppercase hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-colors">
                  WhatsApp Us
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}

