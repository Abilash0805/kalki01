import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useRef, type PointerEvent } from 'react';
import { Shield, Heart, Star, CheckCircle, Users, Handshake, MessageCircle, Phone, Mail, ArrowUpRight, ArrowDown } from 'lucide-react';
import { home, projects, site } from '@/content';
import { mediaUrl } from '@/lib/media';
import SplitText from '@/components/motion/SplitText';
import SectionHeading from '@/components/motion/SectionHeading';
import TiltCard from '@/components/motion/TiltCard';
import Reveal3D from '@/components/motion/Reveal3D';
import Magnetic from '@/components/motion/Magnetic';
import VelocityMarquee from '@/components/motion/VelocityMarquee';

const EASE = [0.16, 1, 0.3, 1] as const;

const whyIcons: Record<string, React.ReactNode> = {
  w1: <Shield size={26} />, w2: <Heart size={26} />, w3: <Star size={26} />,
  w4: <CheckCircle size={26} />, w5: <Users size={26} />, w6: <Handshake size={26} />
};

/* ───────────────────────── HERO ─────────────────────────
   Pinned for a beat of scroll: the whole frame tilts back in 3D and shrinks into
   a rounded card while the copy flies toward the viewer and dissolves. The photo
   also drifts against the pointer for depth. */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 80, damping: 30, mass: 0.5 });

  const frameScale = useTransform(p, [0, 1], [1, reduce ? 1 : 0.82]);
  const frameRotateX = useTransform(p, [0, 1], [0, reduce ? 0 : 16]);
  const frameRadius = useTransform(p, [0, 0.6], [0, reduce ? 0 : 36]);
  const frameY = useTransform(p, [0, 1], ['0%', reduce ? '0%' : '4%']);
  const imgScale = useTransform(p, [0, 1], [1.12, reduce ? 1.12 : 1.4]);
  const copyY = useTransform(p, [0, 1], [0, reduce ? 0 : -160]);
  const copyZ = useTransform(p, [0, 1], [0, reduce ? 0 : 260]);
  const copyOpacity = useTransform(p, [0, 0.55], [1, 0]);
  const veil = useTransform(p, [0, 1], [0.15, 0.55]);

  // Pointer parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 20 });
  const smy = useSpring(my, { stiffness: 60, damping: 20 });
  const imgX = useTransform(smx, (v) => v * -26);
  const imgY = useTransform(smy, (v) => v * -18);
  const copyTiltY = useTransform(smx, (v) => v * 4);
  const copyTiltX = useTransform(smy, (v) => v * -3);

  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'touch' || reduce) return;
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  return (
    <section ref={ref} onPointerMove={onMove} className="relative h-[180vh] bg-[hsl(var(--footer-bg))]">
      <div className="sticky top-0 h-screen overflow-hidden" style={{ perspective: 1400, perspectiveOrigin: '50% 100%' }}>
        <motion.div
          style={{ scale: frameScale, rotateX: frameRotateX, borderRadius: frameRadius, y: frameY, transformOrigin: '50% 100%' }}
          className="relative h-full w-full overflow-hidden kf-grain will-change-transform shadow-[0_60px_120px_-40px_rgba(0,0,0,0.8)]"
        >
          <motion.img
            src={mediaUrl('pages/home/hero')}
            alt="Kalki Foundations — Premium Real Estate in Chennai"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ scale: imgScale, x: imgX, y: imgY }}
            initial={{ filter: 'brightness(0.3) blur(12px)' }}
            animate={{ filter: 'brightness(1) blur(0px)', transitionEnd: { filter: 'none' } }}
            transition={{ duration: 1.8, ease: EASE }}
            fetchPriority="high"
            loading="eager"
            width={1920}
            height={1080}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/25 pointer-events-none" />
          <motion.div className="absolute inset-0 bg-black pointer-events-none" style={{ opacity: veil }} />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_100%,rgba(232,193,13,0.22),transparent_55%)] pointer-events-none" />
          {/* Darkens the strip behind the header so the logo and menu stay legible */}
          <div aria-hidden className="absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-black/75 via-black/35 to-transparent pointer-events-none" />

          <div className="relative z-10 h-full" style={{ perspective: 1000 }}>
            {/* Copy sits in the space below the fixed header (h-24 / md:h-28) and is
                sized against viewport height, so it never runs up under the menu. */}
            <motion.div
              style={{ y: copyY, z: copyZ, opacity: copyOpacity, rotateX: copyTiltX, rotateY: copyTiltY }}
              className="max-w-7xl mx-auto h-full px-6 md:px-10 pt-24 md:pt-28 pb-6 md:pb-8 w-full flex flex-col"
            >
              <div className="flex-1 min-h-0 flex flex-col justify-center max-w-4xl py-[2vh]">
                <motion.p
                  initial={{ opacity: 0, letterSpacing: '1em' }}
                  animate={{ opacity: 1, letterSpacing: '0.35em' }}
                  transition={{ duration: 1.4, delay: 0.2, ease: EASE }}
                  className="text-[10px] md:text-xs uppercase font-bold mb-[2.5vh] flex items-center gap-3"
                  style={{ color: '#e8c10d' }}
                >
                  <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1, delay: 0.5, ease: EASE }} className="inline-block w-12 h-px bg-[#e8c10d] origin-left" />
                  Chennai's Trusted Real Estate Partner
                </motion.p>
                <h1 className="font-heading text-[clamp(2.3rem,min(7vw,8.5vh),6.25rem)] font-bold text-white leading-[1] tracking-tight mb-[3vh] uppercase">
                  <SplitText text={home.hero.headline} delay={0.35} />
                  <SplitText text={home.hero.headline2} delay={0.6} className="kf-gold-text" />
                </h1>
                <motion.p
                  style={{ whiteSpace: 'pre-line' }}
                  initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{ duration: 1.1, delay: 1, ease: EASE }}
                  className="text-white/75 text-[clamp(0.95rem,min(1.5vw,2.2vh),1.2rem)] leading-relaxed max-w-xl mb-[4vh]"
                >
                  {home.hero.subheadline}
                </motion.p>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 1.2, ease: EASE }}
                  className="flex flex-wrap gap-3 md:gap-4"
                >
                  <Magnetic>
                    <Link to="/projects" className="group relative inline-flex items-center gap-2 overflow-hidden px-6 md:px-8 py-3.5 md:py-4 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase">
                      <span className="absolute inset-0 bg-[#f5df1f] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                      <span className="relative">{home.hero.cta_primary}</span>
                      <ArrowUpRight size={16} className="relative transition-transform duration-500 group-hover:rotate-45" />
                    </Link>
                  </Magnetic>
                  <Magnetic>
                    <Link to="/contact" className="group relative inline-flex overflow-hidden px-6 md:px-8 py-3.5 md:py-4 border border-white/60 text-white font-bold text-xs tracking-widest uppercase">
                      <span className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                      <span className="relative group-hover:text-black transition-colors duration-500">{home.hero.cta_secondary}</span>
                    </Link>
                  </Magnetic>
                </motion.div>
              </div>

              <div className="shrink-0 border-t border-white/15 pt-5 md:pt-6 flex items-end justify-between gap-8 [@media(max-height:620px)]:hidden">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-10 md:gap-x-14 gap-y-4">
                  {home.hero.trust_stats.map((s, i) => (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, y: 30, rotateX: -60 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{ duration: 0.9, delay: 1.35 + i * 0.1, ease: EASE }}
                      className="flex flex-col"
                    >
                      <span style={{ whiteSpace: 'pre-line' }} className="font-heading text-base md:text-xl font-bold text-[hsl(var(--primary))] uppercase">{s.value}</span>
                      <span style={{ whiteSpace: 'pre-line' }} className="text-white/55 text-[10px] md:text-xs tracking-widest uppercase mt-0.5">{s.label}</span>
                    </motion.div>
                  ))}
                </div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.9, duration: 1 }}
                  className="hidden md:flex items-center gap-3 text-white/50 text-[10px] tracking-[0.4em] uppercase"
                >
                  <span>Scroll</span>
                  <span className="relative block h-10 w-px bg-white/20 overflow-hidden">
                    <motion.span
                      className="absolute left-0 top-0 w-px h-1/2 bg-[#e8c10d]"
                      animate={{ y: ['-100%', '200%'] }}
                      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </span>
                  <ArrowDown size={12} />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────── SERVICES: 3D CARD STACK ───────────────────
   Each card pins under the header; as the next one slides over it, the card
   underneath tips back and sinks into depth. */
function StackCard({ svc, index, total, progress }: { svc: (typeof home.services.items)[number]; index: number; total: number; progress: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: inner } = useScroll({ target: cardRef, offset: ['start end', 'start start'] });
  const imgScale = useTransform(inner, [0, 1], [1.5, 1]);
  const start = index / total;
  const targetScale = 1 - (total - index - 1) * 0.06;
  const scale = useTransform(progress, [start, 1], [1, reduce ? 1 : targetScale]);
  const rotateX = useTransform(progress, [start, Math.min(1, start + 1 / total), 1], [0, reduce ? 0 : -6, reduce ? 0 : -10]);
  // Darken with an overlay's opacity (compositor-only) rather than a CSS filter.
  const shade = useTransform(progress, [start, 1], [0, index === total - 1 ? 0 : 0.45]);

  const [intro, ...bullets] = svc.description.split('\n');

  return (
    <div ref={cardRef} className="sticky top-[12vh] md:top-[14vh] h-[78vh] md:h-[72vh] flex items-start justify-center" style={{ perspective: 1600 }}>
      <motion.article
        style={{ scale, rotateX, top: `${index * 22}px`, transformOrigin: '50% 0%' }}
        className="relative w-full h-full grid grid-cols-1 md:grid-cols-[1.15fr_1fr] overflow-hidden bg-[hsl(var(--footer-bg))] text-white shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] border border-white/10 will-change-transform"
      >
        <div className="relative overflow-hidden h-[26vh] md:h-full">
          <motion.img src={mediaUrl(svc.image_slot)} alt={svc.title} style={{ scale: imgScale }} className="absolute inset-0 w-full h-full object-cover" loading="lazy" width={900} height={700} />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/40" />
          <span className="absolute top-6 left-6 font-heading text-7xl md:text-9xl font-bold text-white/15 leading-none select-none">0{index + 1}</span>
        </div>
        <div className="relative flex flex-col justify-center p-6 md:p-14">
          <span className="text-[10px] tracking-[0.4em] uppercase text-[hsl(var(--primary))] font-bold mb-2 md:mb-4">0{index + 1} / 0{total}</span>
          <h3 className="font-heading text-2xl md:text-5xl font-bold uppercase leading-tight mb-3 md:mb-5">{svc.title}</h3>
          <p className="text-white/65 text-sm md:text-base leading-relaxed mb-4 md:mb-6">{intro}</p>
          <ul className="space-y-1.5 md:space-y-2.5 mb-5 md:mb-8">
            {bullets.map((b, i) => (
              <motion.li
                key={b}
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.7, delay: 0.1 + i * 0.08, ease: EASE }}
                className="flex items-center gap-3 text-sm text-white/80"
              >
                <span className="h-px w-5 bg-[hsl(var(--primary))]" />
                {b}
              </motion.li>
            ))}
          </ul>
          <Link to="/contact" className="group inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[hsl(var(--primary))] w-fit">
            Enquire Now
            <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
          </Link>
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 bg-black z-10" style={{ opacity: shade }} />
      </motion.article>
    </div>
  );
}

function ServicesStack() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const items = home.services.items;
  return (
    <section className="relative bg-[hsl(var(--background))] pt-28 md:pt-36 pb-24">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
          <SectionHeading eyebrow="What We Do" heading={home.services.heading} subheading={home.services.subheading} />
          <Magnetic>
            <Link to="/services" className="group relative inline-flex overflow-hidden px-8 py-4 border border-[hsl(var(--primary))] text-[hsl(var(--primary))] font-bold text-xs tracking-widest uppercase shrink-0">
              <span className="absolute inset-0 bg-[hsl(var(--primary))] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
              <span className="relative group-hover:text-[hsl(var(--primary-foreground))] transition-colors duration-500">View All Services</span>
            </Link>
          </Magnetic>
        </div>
        <div ref={ref} className="relative">
          {items.map((svc, i) => (
            <StackCard key={svc.id} svc={svc} index={i} total={items.length} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── PROJECTS: 3D COVERFLOW ───────────────────
   Vertical scroll drives a carousel of project cards around a curved 3D track. */
function CoverCard({ prj, index, pos }: { prj: (typeof projects.items)[number]; index: number; pos: MotionValue<number> }) {
  const d = useTransform(pos, (v) => index - v);
  const x = useTransform(d, (v) => `${v * 78}%`);
  const rotateY = useTransform(d, (v) => Math.max(-55, Math.min(55, v * -42)));
  const z = useTransform(d, (v) => -Math.abs(v) * 320);
  const opacity = useTransform(d, (v) => Math.max(0, 1 - Math.abs(v) * 0.45));
  const scale = useTransform(d, (v) => 1 - Math.min(0.2, Math.abs(v) * 0.12));
  const imgX = useTransform(d, (v) => `${v * -4}%`);

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ perspective: 1400 }}>
    <motion.div
      style={{ x, rotateY, z, opacity, scale, transformStyle: 'preserve-3d' }}
      className="pointer-events-auto w-[min(78vw,46vh,500px)] h-[min(104vw,62vh,660px)] will-change-transform"
    >
      <Link to="/projects" className="group block relative h-full w-full overflow-hidden bg-black shadow-[0_50px_100px_-30px_rgba(0,0,0,0.85)] border border-white/10">
        <motion.img
          src={mediaUrl(prj.image_slot)}
          alt={prj.name}
          style={{ x: imgX, scale: 1.08 }}
          className="absolute inset-0 w-full h-full object-cover transition-[filter] duration-700 group-hover:brightness-110"
          loading="lazy"
          width={700}
          height={900}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute top-5 left-5 flex gap-2">
          <span className="bg-[hsl(var(--primary))] text-[#222] text-[10px] tracking-widest uppercase px-3 py-1 font-bold">{prj.type}</span>
          <span className="bg-black/50 backdrop-blur text-white/90 text-[10px] tracking-widest uppercase px-3 py-1 font-bold border border-white/20">{prj.status}</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-7 md:p-9">
          <p className="text-[hsl(var(--primary))] text-xs font-semibold tracking-[0.25em] uppercase mb-3">{prj.location}</p>
          <h3 className="font-heading text-2xl md:text-4xl font-bold text-white uppercase leading-tight mb-5">{prj.name}</h3>
          <span className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-white/80 group-hover:text-[hsl(var(--primary))] transition-colors">
            Explore Project <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
          </span>
        </div>
      </Link>
    </motion.div>
    </div>
  );
}

function ProjectsCoverflow() {
  const ref = useRef<HTMLElement>(null);
  const items = projects.items;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 70, damping: 28, mass: 0.5 });
  const pos = useTransform(smooth, [0.05, 0.95], [0, items.length - 1], { clamp: true });
  const counter = useTransform(pos, (v) => `0${Math.round(v) + 1}`);
  const bar = useTransform(smooth, [0.05, 0.95], [0, 1]);

  return (
    <section ref={ref} className="relative bg-[hsl(var(--footer-bg))]" style={{ height: `${items.length * 90 + 60}vh` }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,rgba(232,193,13,0.14),transparent_60%)]" />
        <div aria-hidden className="absolute inset-0" style={{ perspective: 700 }}>
          <div className="absolute left-[-50%] right-[-50%] top-[62%] h-[120%] kf-grid-floor opacity-60" style={{ transform: 'rotateX(70deg)', transformOrigin: '50% 0%' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 pt-24 md:pt-28 flex items-end justify-between gap-6">
          <SectionHeading eyebrow="Featured Projects" heading="Current Launches" dark />
          <div className="hidden md:flex items-center gap-4 text-white/50 text-xs tracking-[0.3em] font-bold pb-6">
            <motion.span className="text-[hsl(var(--primary))] font-heading text-3xl tabular-nums">{counter}</motion.span>
            <span className="relative block w-32 h-px bg-white/15 overflow-hidden">
              <motion.span className="absolute inset-0 bg-[hsl(var(--primary))] origin-left" style={{ scaleX: bar }} />
            </span>
            <span>0{items.length}</span>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 top-[18vh] md:top-[16vh]">
          {items.map((prj, i) => (
            <CoverCard key={prj.id} prj={prj} index={i} pos={pos} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── WHY US ───────────────────────── */
function WhyUs() {
  return (
    <section className="relative bg-[hsl(var(--muted))] py-28 md:py-36 overflow-hidden">
      <div aria-hidden className="absolute -right-40 top-10 w-[520px] h-[520px] rounded-full bg-[hsl(var(--primary))]/10 blur-3xl" />
      <div className="max-w-7xl mx-auto px-6 md:px-10 relative">
        <SectionHeading eyebrow="Our Promise" heading={home.why_us.heading} subheading={home.why_us.subheading} align="center" className="mb-20" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {home.why_us.points.map((p, i) => (
            <Reveal3D key={p.id} offset={(i % 3) * 0.5}>
              <TiltCard className="group bg-[hsl(var(--background))] p-9 border border-[hsl(var(--border))] overflow-hidden transition-colors duration-500 hover:border-[hsl(var(--primary))]">
                <span aria-hidden className="absolute -right-2 -top-6 font-heading text-[8rem] font-bold leading-none text-[hsl(var(--primary))]/10 select-none" style={{ transform: 'translateZ(20px)' }}>
                  0{i + 1}
                </span>
                <div style={{ transform: 'translateZ(50px)' }} className="relative">
                  <div className="w-14 h-14 mb-6 flex items-center justify-center rounded-full border border-[hsl(var(--primary))]/40 text-[hsl(var(--primary))] transition-all duration-700 group-hover:bg-[hsl(var(--primary))] group-hover:text-[hsl(var(--primary-foreground))] group-hover:[transform:rotateY(180deg)]">
                    {whyIcons[p.id] ?? <Handshake size={26} />}
                  </div>
                  <h3 style={{ whiteSpace: 'pre-line' }} className="font-heading text-lg font-bold text-[hsl(var(--foreground))] uppercase mb-3">{p.title}</h3>
                  <p style={{ whiteSpace: 'pre-line' }} className="text-[hsl(var(--muted-foreground))] text-sm leading-relaxed">{p.detail}</p>
                  <span className="block mt-6 h-px w-10 bg-[hsl(var(--primary))] transition-all duration-700 group-hover:w-full" />
                </div>
              </TiltCard>
            </Reveal3D>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── CTA ───────────────────────── */
function Cta() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ringsRotate = useTransform(scrollYProgress, [0, 1], [-30, 30]);
  const ringsScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1, 1.15]);

  return (
    <section ref={ref} className="relative bg-[hsl(var(--footer-bg))] py-24 md:py-36 overflow-hidden">
      <motion.div aria-hidden className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[720px] h-[720px] pointer-events-none hidden md:block" style={{ perspective: 1000, rotate: ringsRotate, scale: ringsScale }}>
        <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
          <div className="kf-ring kf-ring-a inset-0" />
          <div className="kf-ring kf-ring-b inset-[12%]" />
          <div className="kf-ring kf-ring-c inset-[24%] border-[rgba(245,223,31,0.5)]" />
          <div className="absolute inset-[42%] rounded-full bg-[radial-gradient(circle,rgba(232,193,13,0.45),transparent_70%)] blur-2xl" />
        </div>
      </motion.div>

      <div className="relative max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          <div>
            <SectionHeading eyebrow="Get in Touch" heading={home.cta.heading} subheading={home.cta.subheading} dark className="mb-10" />
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: '-60px' }}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1, delayChildren: 0.3 } } }}
              className="flex flex-col gap-3"
            >
              {[
                { href: `tel:${site.phone_mobile.replace(/\s/g, '')}`, icon: <Phone size={16} />, label: site.phone_mobile },
                { href: `tel:${site.phone_landline.replace(/\s/g, '')}`, icon: <Phone size={16} />, label: site.phone_landline },
                { href: `mailto:${site.email}`, icon: <Mail size={16} />, label: site.email },
              ].map((c) => (
                <motion.a
                  key={c.label}
                  href={c.href}
                  variants={{ hidden: { opacity: 0, x: -30 }, visible: { opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE } } }}
                  className="group flex items-center gap-3 text-white/70 hover:text-[hsl(var(--primary))] transition-colors text-sm w-fit"
                >
                  <span className="text-[hsl(var(--primary))]">{c.icon}</span>
                  <span className="relative">
                    {c.label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[hsl(var(--primary))] transition-all duration-500 group-hover:w-full" />
                  </span>
                </motion.a>
              ))}
              <motion.div variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } }} className="mt-4">
                <Magnetic>
                  <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" className="group relative inline-flex items-center gap-2 overflow-hidden px-7 py-4 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase">
                    <span className="absolute inset-0 bg-[#f5df1f] translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                    <MessageCircle size={16} className="relative" /> <span className="relative">WhatsApp Enquiry</span>
                  </a>
                </Magnetic>
              </motion.div>
            </motion.div>
          </div>

          <Reveal3D axis="y">
            <TiltCard max={8}>
              <Link to="/contact" className="block relative p-10 md:p-14 border border-white/15 hover:border-[hsl(var(--primary))] bg-white/[0.03] backdrop-blur-sm transition-colors duration-500 text-center group overflow-hidden">
                <div style={{ transform: 'translateZ(60px)' }}>
                  <p className="font-heading text-3xl md:text-4xl font-bold text-white uppercase mb-4 group-hover:text-[hsl(var(--primary))] transition-colors duration-500">Send Us an Enquiry</p>
                  <p className="text-white/50 text-sm mb-8">Fill in our contact form and we'll get back to you within 24 hours.</p>
                  <span className="relative inline-flex items-center gap-2 overflow-hidden px-8 py-4 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] font-bold text-xs tracking-widest uppercase">
                    Send Enquiry <ArrowUpRight size={16} className="transition-transform duration-500 group-hover:rotate-45" />
                  </span>
                </div>
              </Link>
            </TiltCard>
          </Reveal3D>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const ribbon = home.hero.trust_stats.map((s) => `${s.value} ${s.label}`);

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
        <Hero />

        <div className="relative bg-[hsl(var(--footer-bg))] py-8 md:py-10 overflow-hidden border-y border-white/10">
          <VelocityMarquee items={ribbon} className="font-heading text-4xl md:text-6xl font-bold uppercase text-transparent [-webkit-text-stroke:1px_rgba(232,193,13,0.7)]" />
          <VelocityMarquee items={['Building Trust', 'Creating Legacy', 'Chennai', 'DTCP Approved', 'RERA Registered']} baseVelocity={2} className="mt-3 font-heading text-2xl md:text-3xl font-bold uppercase text-white/80" />
        </div>

        <ServicesStack />
        <ProjectsCoverflow />
        <WhyUs />
        <Cta />
      </main>
    </>
  );
}
