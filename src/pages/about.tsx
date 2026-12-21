import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { about } from '@/content';
import { mediaUrl } from '@/lib/media';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Us — Kalki Foundations | Chennai Real Estate Developer</title>
        <meta name="description" content="Learn about Kalki Foundations — a Chennai-based real estate and property development company committed to transparency, quality and customer satisfaction." />
        <meta property="og:title" content="About Kalki Foundations" />
        <meta property="og:description" content="Chennai-based real estate developer committed to transparency, reliability and professional service." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="bg-[hsl(var(--footer-bg))] pt-36 pb-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Who We Are</motion.p>
              <motion.h1 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-5xl md:text-6xl font-bold text-white uppercase leading-tight mb-4">{about.hero.heading}</motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl max-w-2xl leading-relaxed">{about.hero.subheading}</motion.p>
            </motion.div>
          </div>
        </section>

        {/* Intro */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
                <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Our Story</motion.p>
                <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-4xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight mb-8">{about.intro.heading}</motion.h2>
                <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-[hsl(var(--muted-foreground))] text-base leading-relaxed mb-5">{about.intro.body1}</motion.p>
                <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-[hsl(var(--muted-foreground))] text-base leading-relaxed mb-5">{about.intro.body2}</motion.p>
                <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-[hsl(var(--muted-foreground))] text-base leading-relaxed">{about.intro.body3}</motion.p>
              </motion.div>
              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.65, ease: 'easeOut' as const }}>
                <img src={mediaUrl('pages/about/team')} alt="Kalki Foundations team" className="w-full h-80 object-cover" loading="lazy" width={700} height={500} />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="bg-[hsl(var(--muted))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger} className="text-center mb-16">
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-3">What We Stand For</motion.p>
              <motion.h2 variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight">Our Core Values</motion.h2>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {about.values.map((v) => (
                <motion.div key={v.id} variants={fadeUp} className="bg-[hsl(var(--background))] p-8 border border-[hsl(var(--border))]">
                  <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-5" />
                  <h3 style={{ whiteSpace: 'pre-line' }} className="font-heading text-base font-bold text-[hsl(var(--foreground))] uppercase mb-3">{v.title}</h3>
                  <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{v.detail}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Mission */}
        <section className="bg-[hsl(var(--footer-bg))] py-20 md:py-28">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Our Mission</motion.p>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white uppercase leading-tight mb-8">{about.mission.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl leading-relaxed mb-10">{about.mission.body}</motion.p>
              <motion.div variants={fadeUp}>
                <Link to="/contact" className="inline-block px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us Today
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}

