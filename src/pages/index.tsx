import { Helmet } from '@dr.pogodin/react-helmet';
import { ArrowUpRight, Plus } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import ProjectCard from '@/components/ProjectCard';
import LandToHome from '@/components/motion/LandToHome';
import ScrollWords from '@/components/motion/ScrollWords';
import SplitText from '@/components/motion/SplitText';
import Canvas3D from '@/components/three/Canvas3D';
import { about, home, projects } from '@/content';
import { mediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';
import { supports3D } from '@/lib/webgl';

const EASE = [0.16, 1, 0.3, 1] as const;

/** Full-screen aerial with the company mark as a gold 3D sculpture. The section is
 *  pinned while scrolling flies the camera through the mark into the page below. */
function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [can3D] = useState(supports3D);
  const fly = can3D && !reduce;
  const { scrollYProgress } = useScroll({ target: ref, offset: fly ? ['start start', 'end end'] : ['start start', 'end start'] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, fly ? 1.5 : 1]);
  const copyY = useTransform(scrollYProgress, [0, 0.4], [0, reduce ? 0 : -90]);
  const copyOpacity = useTransform(scrollYProgress, [0.05, 0.34], [1, fly ? 0 : 1]);
  const copyHit = useTransform(copyOpacity, (o) => (o < 0.1 ? 'hidden' : 'visible'));
  // The mark's opening is already white by now; this makes sure the last frame is too
  const white = useTransform(scrollYProgress, [0.86, 0.97], [0, fly ? 1 : 0]);

  return (
    <section ref={ref} className={cn('relative text-white', fly ? 'h-[210vh] lg:h-[250vh]' : 'h-[100svh] min-h-[34rem]')}>
      <div className={cn('overflow-hidden bg-umber', fly ? 'sticky top-0 h-[100svh] min-h-[34rem]' : 'relative h-full')}>
        <motion.div style={{ scale: imgScale }} className="absolute inset-0">
          <motion.img
            src={mediaUrl('pages/home/hero')}
            srcSet={`${mediaUrl('pages/home/hero-small')} 1100w, ${mediaUrl('pages/home/hero')} 2000w`}
            sizes="100vw"
            alt="Aerial view of tree-lined homes in a planned residential community"
            className="h-full w-full object-cover"
            initial={{ scale: reduce ? 1 : 1.22 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2.4, ease: EASE }}
            fetchPriority="high"
            width={2000}
            height={1498}
          />
        </motion.div>
        <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(18,14,11,0.96)_0%,rgba(18,14,11,0.72)_45%,rgba(18,14,11,0.5)_100%)]" />
        {can3D && (
          <Canvas3D
            create={(canvas, still) => import('@/components/three/LogoScene').then((m) => m.createLogoScene(canvas, () => (still ? 0 : scrollYProgress.get()), still))}
            className="absolute inset-0 h-full w-full"
          />
        )}
        <motion.div aria-hidden style={{ opacity: white }} className="absolute inset-0 bg-white pointer-events-none" />

        <motion.div style={{ y: copyY, opacity: copyOpacity, visibility: copyHit }} className="relative h-full kf-gutter flex flex-col justify-end pt-28 pb-8 md:pb-12">
          <h1 className="kf-display lg:max-w-[58%] lg:!text-[clamp(3rem,min(6vw,12vh),6.25rem)]">
            <SplitText text={home.hero.headline} delay={0.25} />
            <SplitText text={home.hero.headline2} delay={0.4} />
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.75, ease: EASE }}
            className="mt-6 md:mt-9 flex flex-col lg:flex-row lg:items-end justify-between gap-7"
          >
            <p className="text-white/85 text-base md:text-lg leading-relaxed max-w-xl">{home.hero.subheadline}</p>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link to="/projects" className="kf-btn kf-btn-gold">{home.hero.cta_primary} <ArrowUpRight size={18} className="kf-arrow" /></Link>
              <Link to="/contact" className="kf-btn kf-btn-line-light">{home.hero.cta_secondary}</Link>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Intro() {
  return (
    <section className="kf-gutter kf-section">
      <ScrollWords text={about.intro.body2} className="text-[clamp(1.6rem,3.7vw,3.4rem)] leading-[1.18] tracking-[-0.03em] font-medium text-ink max-w-[21em]" />
      <Link to="/about" className="kf-btn kf-btn-line-dark mt-10 md:mt-14">About Kalki Foundations <ArrowUpRight size={18} className="kf-arrow" /></Link>
    </section>
  );
}

/** Three photo panels; the chosen one opens to show its details. */
function Services() {
  const [open, setOpen] = useState(0);
  const items = home.services.items;
  return (
    <section className="kf-gutter kf-section">
      <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
        <div>
          <h2 className="kf-h2 text-ink mb-3"><SplitText text={home.services.heading} inView /></h2>
          <p className="text-lg text-ink/70 max-w-xl">{home.services.subheading}</p>
        </div>
        <Link to="/services" className="kf-btn kf-btn-line-dark">All services <ArrowUpRight size={18} className="kf-arrow" /></Link>
      </div>
      <div className="flex flex-col lg:flex-row gap-3 lg:h-[min(76vh,680px)]">
        {items.map((s, i) => {
          const on = open === i;
          const [intro, ...points] = s.description.split('\n');
          return (
            <article
              key={s.id}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
              className={cn('relative overflow-hidden rounded-3xl bg-umber text-white transition-[flex-grow,height] duration-700 ease-out lg:h-full lg:basis-0 min-w-0', on ? 'h-[38rem] lg:grow-[3.2]' : 'h-24 lg:grow')}
            >
              <img src={mediaUrl(s.image_slot)} alt="" loading="lazy" className={cn('absolute inset-x-0 top-0 w-full object-cover transition-transform duration-1000 ease-out lg:h-full', on ? 'h-[62%]' : 'h-full scale-110')} />
              <div className={cn('absolute inset-0 transition-opacity duration-500 bg-[linear-gradient(to_top,rgba(18,14,11,0.96)_35%,rgba(18,14,11,0.75)_62%,transparent_82%)] lg:bg-[linear-gradient(to_top,rgba(18,14,11,0.95)_10%,rgba(18,14,11,0.7)_45%,transparent_80%)]', on ? 'opacity-100' : 'opacity-0')} />
              <div className={cn('absolute inset-0 bg-umber/65 transition-opacity duration-500', on ? 'opacity-0' : 'opacity-100')} />
              <button type="button" onClick={() => setOpen(i)} aria-expanded={on} className="absolute inset-0 text-left" aria-label={`Show ${s.title}`} />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 md:p-9">
                <div className="flex items-center justify-between gap-4">
                  <h3 className={cn('kf-h3', !on && 'lg:!text-xl')}>{s.title}</h3>
                  <Plus aria-hidden size={24} className={cn('shrink-0 transition-all duration-500', on ? 'rotate-45 opacity-0' : 'lg:hidden')} />
                </div>
                <div className={cn('grid transition-[grid-template-rows,opacity] duration-500', on ? 'grid-rows-[1fr] opacity-100 delay-150' : 'grid-rows-[0fr] opacity-0 invisible')}>
                  <div className="overflow-hidden">
                    <div className="lg:w-[34rem] max-w-full">
                      <p className="text-white/85 leading-relaxed pt-3 mb-5">{intro}</p>
                      <ul className="grid sm:grid-cols-2 gap-x-8 mb-6">
                        {points.map((b) => <li key={b} className="border-t border-white/25 py-2.5 text-[0.95rem]">{b}</li>)}
                      </ul>
                      <Link to={`/contact?interest=${encodeURIComponent(s.title)}`} tabIndex={on ? 0 : -1} className="kf-btn kf-btn-gold pointer-events-auto">Enquire <ArrowUpRight size={18} className="kf-arrow" /></Link>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Projects() {
  return (
    <section className="overflow-x-clip bg-umber bg-[radial-gradient(75%_60%_at_50%_0%,rgba(232,193,13,0.15),transparent_70%)] text-white">
      <div className="kf-gutter kf-section">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
          <div>
            <h2 className="kf-h2 mb-3"><SplitText text="Current launches" inView /></h2>
            <p className="text-lg text-white/75 max-w-2xl">{projects.hero.subheading}</p>
          </div>
          <Link to="/projects" className="kf-btn kf-btn-line-light">All projects <ArrowUpRight size={18} className="kf-arrow" /></Link>
        </div>
        <div className="grid md:grid-cols-3 gap-x-6 gap-y-14">
          {projects.items.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  return (
    <section className="kf-gutter kf-section grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="lg:sticky lg:top-32 self-start">
        <h2 className="kf-h2 text-ink mb-5"><SplitText text={home.why_us.heading} inView /></h2>
        <p className="text-lg text-ink/70 leading-relaxed max-w-md mb-8">{home.why_us.subheading}</p>
        <Link to="/why-us" className="kf-btn kf-btn-line-dark">Our commitment <ArrowUpRight size={18} className="kf-arrow" /></Link>
      </div>
      <dl>
        {home.why_us.points.map((p) => (
          <div key={p.id} className="group relative border-t border-ink/15 last:border-b py-7 md:py-9 grid md:grid-cols-2 gap-2 md:gap-8">
            <span aria-hidden className="absolute -top-px left-0 h-0.5 w-full bg-gold origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100" />
            <dt className="kf-h3 !text-[clamp(1.35rem,1.8vw,1.75rem)] text-ink">{p.title}</dt>
            <dd className="text-ink/70 text-lg leading-relaxed">{p.detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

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
        <Hero />
        <Intro />
        <LandToHome />
        <Services />
        <Projects />
        <WhyUs />
        <CtaBand heading={home.cta.heading} subheading={home.cta.subheading} />
      </main>
    </>
  );
}
