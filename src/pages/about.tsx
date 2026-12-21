import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import PageHero from '@/components/motion/PageHero';
import Reveal3D from '@/components/motion/Reveal3D';
import TiltCard from '@/components/motion/TiltCard';
import Magnetic from '@/components/motion/Magnetic';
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
        <PageHero eyebrow="Who We Are" heading={about.hero.heading} subheading={about.hero.subheading} />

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
              <Reveal3D axis="y">
                <TiltCard max={6}>
                  <motion.div
                    initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
                    whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 1.3, ease: [0.76, 0, 0.24, 1] }}
                    className="relative overflow-hidden"
                  >
                    <motion.img
                      src={mediaUrl('pages/about/team')}
                      alt="Kalki Foundations team"
                      initial={{ scale: 1.4 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, margin: '-80px' }}
                      transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full h-96 object-cover"
                      loading="lazy"
                      width={700}
                      height={500}
                    />
                  </motion.div>
                  <div aria-hidden className="absolute -bottom-5 -right-5 w-full h-full border border-[hsl(var(--primary))] -z-10" />
                </TiltCard>
              </Reveal3D>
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {about.values.map((v, i) => (
                <Reveal3D key={v.id} offset={(i % 3) * 0.5}>
                  <TiltCard className="group bg-[hsl(var(--background))] p-9 border border-[hsl(var(--border))] overflow-hidden transition-colors duration-500 hover:border-[hsl(var(--primary))]">
                    <span aria-hidden className="absolute -right-2 -top-6 font-heading text-[8rem] font-bold leading-none text-[hsl(var(--primary))]/10 select-none">0{i + 1}</span>
                    <div className="relative" style={{ transform: 'translateZ(50px)' }}>
                      <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-5 transition-all duration-700 group-hover:w-20" />
                      <h3 style={{ whiteSpace: 'pre-line' }} className="font-heading text-base font-bold text-[hsl(var(--foreground))] uppercase mb-3">{v.title}</h3>
                      <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{v.detail}</p>
                    </div>
                  </TiltCard>
                </Reveal3D>
              ))}
            </div>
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
                <Magnetic>
                <Link to="/contact" className="inline-block px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Contact Us Today
                </Link>
                </Magnetic>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>
  );
}

