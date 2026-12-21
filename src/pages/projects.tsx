import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { projects, site } from '@/content';
import { mediaUrl } from '@/lib/media';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

export default function ProjectsPage() {
  return (
    <>
      <Helmet>
        <title>Our Projects — Kalki Foundations | Real Estate Projects in Chennai</title>
        <meta name="description" content="Explore Kalki Foundations' real estate projects in Chennai — residential plots, land development and construction projects. Contact us for current availability." />
        <meta property="og:title" content="Our Projects — Kalki Foundations" />
        <meta property="og:description" content="Real estate and construction projects by Kalki Foundations in Chennai, Tamil Nadu." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="bg-[hsl(var(--footer-bg))] pt-36 pb-20">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" animate="visible" variants={stagger}>
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Our Work</motion.p>
              <motion.h1 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-5xl md:text-6xl font-bold text-white uppercase leading-tight mb-4">{projects.hero.heading}</motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/65 text-xl max-w-2xl leading-relaxed">{projects.hero.subheading}</motion.p>
            </motion.div>
          </div>
        </section>

        {/* Notice */}
        <div className="bg-[hsl(var(--muted))] border-b border-[hsl(var(--border))]">
          <div className="max-w-7xl mx-auto px-6 md:px-10 py-4">
            <p className="text-[hsl(var(--muted-foreground))] text-sm text-center">{projects.notice}</p>
          </div>
        </div>

        {/* Projects */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {projects.items.map((prj, i) =>
              <motion.div
                key={prj.id}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.65, delay: i % 3 * 0.1, ease: 'easeOut' as const }}
                className="group overflow-hidden border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
                
                  <div className="relative overflow-hidden h-52">
                    <img src={mediaUrl(prj.image_slot)} alt={prj.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" width={600} height={400} />
                    <div className="absolute top-4 left-4">
                      <span className="bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] text-xs tracking-widest uppercase px-3 py-1 font-bold" style={{ color: "#222222" }}>{prj.type}</span>
                    </div>
                  </div>
                  <div className="p-7">
                    <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-4" />
                    <h2 style={{ whiteSpace: 'pre-line' }} className="font-heading text-lg font-bold text-[hsl(var(--foreground))] uppercase mb-1">{prj.name}</h2>
                    <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--primary))] text-xs font-semibold tracking-wide mb-3">{prj.location}</p>
                    <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed mb-5">{prj.description}</p>
                    <div className="flex items-center justify-between">
                      <span style={{ whiteSpace: 'pre-line' }} className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--muted-foreground))] border border-[hsl(var(--border))] px-3 py-1">{prj.status}</span>
                      <Link to="/contact" className="text-xs font-bold tracking-widest uppercase text-[hsl(var(--primary))] hover:underline">
                        Enquire Now →
                      </Link>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-[hsl(var(--footer-bg))] py-20">
          <div className="max-w-4xl mx-auto px-6 md:px-10 text-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-3xl md:text-4xl font-bold text-white uppercase leading-tight mb-4">{projects.cta.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/60 text-lg mb-8">{projects.cta.subheading}</motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4 justify-center">
                <Link to="/contact" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  Send Enquiry
                </Link>
                <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="px-8 py-3.5 border border-white/40 text-white font-bold text-xs tracking-widest uppercase hover:border-[hsl(var(--primary))] hover:text-[hsl(var(--primary))] transition-colors">
                  WhatsApp Us
                </a>
              </motion.div>
            </motion.div>
          </div>
        </section>
      </main>
    </>);

}
