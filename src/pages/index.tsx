import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { motion } from 'motion/react';
import { Shield, Heart, Star, CheckCircle, Users, Handshake, MessageCircle, Phone, Mail } from 'lucide-react';
import { home, site } from '@/content';
import { mediaUrl } from '@/lib/media';

const fadeUp = { hidden: { opacity: 0, y: 28 }, visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: 'easeOut' as const } } } as const;
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } } as const;

const whyIcons: Record<string, React.ReactNode> = {
  shield: <Shield size={28} />, heart: <Heart size={28} />, star: <Star size={28} />,
  check: <CheckCircle size={28} />, users: <Users size={28} />, handshake: <Handshake size={28} />
};

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>Kalki Foundations — Building Trust, Creating Legacy | Chennai Real Estate</title>
        <meta name="description" content="Kalki Foundations is a Chennai-based real estate and construction company offering residential plots, CMDA/DTCP approved plots, construction and land development. Call +91 9566363601." />
        <meta property="og:title" content="Kalki Foundations — Building Trust, Creating Legacy" />
        <meta property="og:description" content="Quality real estate opportunities in Chennai. Transparent dealings, reliable service, professional guidance." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* ── HERO ── */}
        <section className="relative min-h-screen flex flex-col justify-end overflow-hidden">
          <img
            src={mediaUrl('pages/home/hero')}
            alt="Kalki Foundations — Premium Real Estate in Chennai"
            className="absolute inset-0 w-full h-full object-cover"
            fetchPriority="high"
            loading="eager"
            width={1920}
            height={1080} />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/20 pointer-events-none" />

          <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 pb-24 pt-40 w-full">
            <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-3xl">
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-6" style={{ color: "#e8c10d" }}>
                Chennai's Trusted Real Estate Partner
              </motion.p>
              <motion.h1 variants={fadeUp} className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-6 uppercase">
                <span style={{ whiteSpace: 'pre-line' }} className="block">{home.hero.headline}</span>
                <span className="block text-[hsl(var(--primary))]"><span style={{ color: '#f5df1f' }}>{home.hero.headline2}</span></span>
              </motion.h1>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/75 text-lg md:text-xl leading-relaxed max-w-2xl mb-10">
                {home.hero.subheadline}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <Link to="/projects" className="px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors">
                  {home.hero.cta_primary}
                </Link>
                <Link to="/contact" className="px-8 py-3.5 border border-white/60 text-white font-bold text-xs tracking-widest uppercase hover:border-white hover:bg-white/10 transition-colors">
                  {home.hero.cta_secondary}
                </Link>
              </motion.div>
            </motion.div>

            {/* Trust pillars */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6, ease: 'easeOut' as const }}
              className="mt-16 flex flex-wrap gap-x-10 gap-y-5">
              
              {home.hero.trust_stats.map((s) =>
              <div key={s.id} className="flex flex-col">
                  <span style={{ whiteSpace: 'pre-line' }} className="font-heading text-xl font-bold text-[hsl(var(--primary))] uppercase">{s.value}</span>
                  <span style={{ whiteSpace: 'pre-line' }} className="text-white/55 text-xs tracking-widest uppercase mt-0.5">{s.label}</span>
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* ── SERVICES OVERVIEW ── */}
        <section className="bg-[hsl(var(--background))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger} className="mb-14">
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-3">What We Do</motion.p>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight mb-4">{home.services.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-[hsl(var(--muted-foreground))] text-lg max-w-xl">{home.services.subheading}</motion.p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {home.services.items.map((svc) =>
              <motion.div key={svc.id} variants={fadeUp} className="group overflow-hidden bg-[hsl(var(--card))] border border-[hsl(var(--border))]">
                  <div className="overflow-hidden h-52">
                    <img src={mediaUrl(svc.image_slot)} alt={svc.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" width={600} height={400} />
                  </div>
                  <div className="p-7">
                    <div className="w-8 h-0.5 bg-[hsl(var(--primary))] mb-4" />
                    <h3 style={{ whiteSpace: 'pre-line' }} className="font-heading text-lg font-bold text-[hsl(var(--foreground))] uppercase mb-2">{svc.title}</h3>
                    <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{svc.description}</p>
                  </div>
                </motion.div>
              )}
            </motion.div>

            <div className="mt-10 text-center">
              <Link to="/services" className="inline-block px-8 py-3.5 border border-[hsl(var(--primary))] text-[hsl(var(--primary))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))] hover:text-[hsl(var(--primary-foreground))] transition-all duration-200">
                View All Services
              </Link>
            </div>
          </div>
        </section>

        {/* ── WHY CHOOSE US ── */}
        <section className="bg-[hsl(var(--muted))] py-24 md:py-32">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger} className="text-center mb-16">
              <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-3">Our Promise</motion.p>
              <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-[hsl(var(--foreground))] uppercase leading-tight mb-4">{home.why_us.heading}</motion.h2>
              <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-[hsl(var(--muted-foreground))] text-lg max-w-2xl mx-auto">{home.why_us.subheading}</motion.p>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {home.why_us.points.map((p) =>
              <motion.div key={p.id} variants={fadeUp} className="bg-[hsl(var(--background))] p-8 border border-[hsl(var(--border))]">
                  <div className="text-[hsl(var(--primary))] mb-4">{whyIcons[p.id === 'w1' ? 'shield' : p.id === 'w2' ? 'heart' : p.id === 'w3' ? 'star' : p.id === 'w4' ? 'check' : p.id === 'w5' ? 'users' : 'handshake']}</div>
                  <h3 style={{ whiteSpace: 'pre-line' }} className="font-heading text-base font-bold text-[hsl(var(--foreground))] uppercase mb-2">{p.title}</h3>
                  <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{p.detail}</p>
                </motion.div>
              )}
            </motion.div>
          </div>
        </section>

        {/* ── CTA BAND ── */}
        <section className="bg-[hsl(var(--footer-bg))] py-20 md:py-28">
          <div className="max-w-7xl mx-auto px-6 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}>
                <motion.p variants={fadeUp} className="text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4">Get in Touch</motion.p>
                <motion.h2 style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="font-heading text-4xl md:text-5xl font-bold text-white uppercase leading-tight mb-6">{home.cta.heading}</motion.h2>
                <motion.p style={{ whiteSpace: 'pre-line' }} variants={fadeUp} className="text-white/60 text-lg leading-relaxed mb-8">{home.cta.subheading}</motion.p>
                <motion.div variants={fadeUp} className="flex flex-col gap-3">
                  <a href={`tel:${site.phone_mobile.replace(/\s/g, '')}`} className="flex items-center gap-3 text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">
                    <Phone size={16} className="text-[hsl(var(--primary))]" />{site.phone_mobile}
                  </a>
                  <a href={`tel:${site.phone_landline.replace(/\s/g, '')}`} className="flex items-center gap-3 text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">
                    <Phone size={16} className="text-[hsl(var(--primary))]" />{site.phone_landline}
                  </a>
                  <a href={`mailto:${site.email}`} className="flex items-center gap-3 text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm">
                    <Mail size={16} className="text-[hsl(var(--primary))]" />{site.email}
                  </a>
                  <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 px-6 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase hover:bg-[hsl(var(--primary))]/90 transition-colors w-fit">
                    <MessageCircle size={16} /> WhatsApp Enquiry
                  </a>
                </motion.div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.65, ease: 'easeOut' as const }}>
                <Link to="/contact" className="block p-10 border border-white/20 hover:border-[hsl(var(--primary))] transition-colors text-center group">
                  <p className="font-heading text-2xl font-bold text-white uppercase mb-3 group-hover:text-[hsl(var(--primary))] transition-colors">Send Us an Enquiry</p>
                  <p className="text-white/50 text-sm mb-6">Fill in our contact form and we'll get back to you within 24 hours.</p>
                  <span className="inline-block px-8 py-3.5 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase">
                    SEND ENQUIRY →
                  </span>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </main>
    </>);

}
