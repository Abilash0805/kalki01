import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import SplitText from './SplitText';
import ConstructionScene from './ConstructionScene';

/** Inner-page opening: large headline beside the animated tower-crane drawing. */
export default function PageHero({ heading, subheading }: { heading: string; subheading: string }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-pine text-white">
      <div className="kf-gutter grid lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] gap-10 items-end pt-36 md:pt-48 pb-14 md:pb-20">
        <div>
          <h1 className="kf-display !text-[clamp(2.5rem,6vw,5.75rem)] mb-7"><SplitText text={heading} delay={0.1} /></h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-white/75 text-lg md:text-xl leading-relaxed max-w-2xl"
          >
            {subheading}
          </motion.p>
        </div>
        <motion.div aria-hidden style={{ y: sceneY }} className="hidden lg:block aspect-[420/380] w-full max-w-[440px] justify-self-end -mb-20">
          <ConstructionScene className="w-full h-full" />
        </motion.div>
      </div>
    </section>
  );
}
