import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import PageHero from '@/components/motion/PageHero';
import Reveal3D from '@/components/motion/Reveal3D';
import TiltCard from '@/components/motion/TiltCard';
import Magnetic from '@/components/motion/Magnetic';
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
        <PageHero eyebrow="Our Commitment" heading={whyus.hero.heading} subheading={whyus.hero.subheading} />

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
                <Reveal3D key={r.id} offset={(i % 3) * 0.5}>
                  <TiltCard className="group bg-[hsl(var(--background))] p-9 border border-[hsl(var(--border))] overflow-hidden transition-colors duration-500 hover:border-[hsl(var(--primary))]">
                    <span aria-hidden className="absolute -right-2 -top-6 font-heading text-[8rem] font-bold leading-none text-[hsl(var(--primary))]/10 select-none">0{i + 1}</span>
                    <div className="relative" style={{ transform: 'translateZ(50px)' }}>
                      <div className="w-16 h-16 mb-6 flex items-center justify-center rounded-full border border-[hsl(var(--primary))]/40 text-[hsl(var(--primary))] transition-all duration-700 group-hover:bg-[hsl(var(--primary))] group-hover:text-[hsl(var(--primary-foreground))] group-hover:[transform:rotateY(180deg)]">{icons[i]}</div>
                      <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-lg font-bold text-[hsl(var(--foreground))] uppercase mb-3">{r.title}</h2>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{r.detail}</p>
                      <span className="block mt-6 h-px w-10 bg-[hsl(var(--primary))] transition-all duration-700 group-hover:w-full" />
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
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white uppercase leading-tight mb-4">{whyus.cta.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/60 text-lg mb-8">{whyus.cta.subheading}</motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
                <Magnetic>
                <Link to="/contact" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us
                </Link>
                </Magnetic>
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

