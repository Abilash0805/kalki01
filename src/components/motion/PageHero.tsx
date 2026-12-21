import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import SplitText from './SplitText';
import ConstructionScene from './ConstructionScene';

interface PageHeroProps {
  eyebrow: string;
  heading: string;
  subheading: string;
  headingClassName?: string;
}

/** Dark inner-page hero with a receding 3D perspective grid, a blueprint-style
 *  animated construction scene and a scroll-driven fly-through as the visitor scrolls past. */
export default function PageHero({ eyebrow, heading, subheading, headingClassName }: PageHeroProps) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const gridRotate = useTransform(scrollYProgress, [0, 1], [62, reduce ? 62 : 80]);
  const gridY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -80]);
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -220]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-[hsl(var(--footer-bg))] pt-40 pb-28 md:pt-48 md:pb-36">
      {/* Perspective grid floor */}
      <div aria-hidden className="absolute inset-0" style={{ perspective: 700, perspectiveOrigin: '50% 30%' }}>
        <motion.div
          className="absolute left-[-50%] right-[-50%] top-[40%] h-[160%] kf-grid-floor"
          style={{ rotateX: gridRotate, y: gridY, transformOrigin: '50% 0%' }}
        />
      </div>
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(232,193,13,0.16),transparent_60%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[hsl(var(--footer-bg))] to-transparent" />

      {/* Animated construction scene (tower crane placing a beam on a rising building) */}
      <motion.div aria-hidden style={{ y: sceneY }} className="absolute inset-0 pointer-events-none hidden lg:block">
        {/* Aligned to the same content column as the header and copy */}
        <div className="relative max-w-7xl h-full mx-auto px-6 md:px-10">
          <div className="absolute right-6 md:right-10 bottom-[8%] h-[min(60%,440px)] max-w-[36%] aspect-[420/380]">
            <div aria-hidden className="absolute inset-[-10%] bg-[radial-gradient(ellipse_at_60%_60%,rgba(232,193,13,0.12),transparent_65%)]" />
            <ConstructionScene className="relative w-full h-full" />
          </div>
        </div>
      </motion.div>

      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative max-w-7xl mx-auto px-6 md:px-10">
        <div className="lg:max-w-[58%]">
        <motion.p
          initial={{ opacity: 0, letterSpacing: '0.9em' }}
          animate={{ opacity: 1, letterSpacing: '0.35em' }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-[hsl(var(--primary))] text-xs uppercase font-bold mb-5 flex items-center gap-3"
        >
          <motion.span initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.9, delay: 0.2 }} className="inline-block w-10 h-px bg-[hsl(var(--primary))] origin-left" />
          {eyebrow}
        </motion.p>
        <h1 className={headingClassName ?? 'font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-white uppercase leading-[1.05] mb-6 max-w-5xl'}>
          <SplitText text={heading} delay={0.15} />
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          style={{ whiteSpace: 'pre-line' }}
          className="text-white/65 text-lg md:text-xl max-w-2xl leading-relaxed"
        >
          {subheading}
        </motion.p>
        </div>
      </motion.div>
    </section>
  );
}
