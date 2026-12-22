import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import type { Blueprint } from '@/components/three/BlueprintScene';
import Canvas3D from '@/components/three/Canvas3D';
import ConstructionScene from './ConstructionScene';
import SplitText from './SplitText';

/** Inner-page opening: large headline beside a glowing 3D blueprint that draws itself. */
export default function PageHero({ heading, subheading, scene }: { heading: string; subheading: string; scene: Blueprint }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 110]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 50]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-umber text-white">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(70%_75%_at_50%_0%,rgba(232,193,13,0.17),transparent_70%),radial-gradient(45%_75%_at_78%_60%,rgba(227,178,52,0.15),transparent_70%)]" />
      <motion.div aria-hidden style={{ y: sceneY }} className="absolute inset-x-0 bottom-0 h-[19rem] sm:h-[24rem] lg:h-auto lg:top-0">
        <Canvas3D
          create={(canvas, still) => import('@/components/three/BlueprintScene').then((m) => m.createBlueprintScene(canvas, scene, still))}
          className="h-full w-full"
          fallback={<ConstructionScene className="mx-auto h-full" />}
        />
      </motion.div>
      <motion.div style={{ y: copyY }} className="relative kf-gutter flex flex-col justify-end pt-36 pb-[19rem] sm:pb-[24rem] lg:pt-44 lg:pb-20 lg:min-h-[min(46rem,88svh)] pointer-events-none">
        <div className="lg:max-w-[56%]">
          <h1 className="kf-display !text-[clamp(2.5rem,5.4vw,5.25rem)] mb-7"><SplitText text={heading} delay={0.1} /></h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="text-white/80 text-lg md:text-xl leading-relaxed max-w-xl"
          >
            {subheading}
          </motion.p>
        </div>
      </motion.div>
    </section>
  );
}
