import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { Blueprint } from '@/components/three/BlueprintScene';
import Canvas3D from '@/components/three/Canvas3D';
import ConstructionScene from './ConstructionScene';
import SplitText from './SplitText';

/** Full-screen inner-page opening: large headline beside a glowing 3D blueprint that draws itself. */
export default function PageHero({ heading, subheading, scene }: { heading: string; subheading: string; scene: Blueprint }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 50]);

  return (
    <section ref={ref} className="relative flex min-h-[100svh] flex-col overflow-hidden bg-umber text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_75%_at_50%_0%,rgba(232,193,13,0.17),transparent_70%),radial-gradient(45%_75%_at_78%_60%,rgba(227,178,52,0.15),transparent_70%)]" />
      <motion.div style={{ y: copyY }} className="relative z-10 kf-gutter flex flex-col justify-end pt-36 lg:flex-1 lg:pt-44 lg:pb-20 pointer-events-none">
        <div className="lg:max-w-[56%]">
          <h1 className="kf-display !text-[clamp(2.5rem,5.4vw,5.25rem)] mb-7"><SplitText text={heading} delay={0.05} /></h1>
          <motion.p
            initial={{ y: 20 }} // never faded out: it counts as loaded only once visible
            animate={{ y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="text-white/80 text-lg md:text-xl leading-relaxed max-w-xl"
          >
            {subheading}
          </motion.p>
        </div>
      </motion.div>
      {/* Phones: the drawing takes the rest of the screen under the words. Wide screens: it fills the banner behind them. */}
      <motion.div aria-hidden style={{ y: sceneY }} className="relative min-h-[19rem] flex-1 sm:min-h-[24rem] lg:absolute lg:inset-0 lg:min-h-0">
        <Canvas3D
          create={(canvas, level) => import('@/components/three/BlueprintScene').then((m) => m.createBlueprintScene(canvas, scene, level))}
          className="absolute inset-0 h-full w-full"
          fallback={<div className="absolute inset-0"><ConstructionScene className="mx-auto h-full" /></div>}
        />
      </motion.div>
    </section>
  );
}
