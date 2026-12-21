import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface Reveal3DProps {
  children: ReactNode;
  className?: string;
  /** Extra scroll lag for items further along a row, 0..1. */
  offset?: number;
  /** Rotate axis for the entrance. */
  axis?: 'x' | 'y';
}

/** Scroll-linked 3D entrance: the element swings up from a tilted plane as it
 *  scrolls into view, scrubbed to the scroll position (not a one-shot animation). */
export default function Reveal3D({ children, className, offset = 0, axis = 'x' }: Reveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 1.05', 'start 0.55'] });
  const p = useSpring(useTransform(scrollYProgress, [offset * 0.35, 1], [0, 1]), { stiffness: 120, damping: 24, mass: 0.4 });
  const rot = useTransform(p, [0, 1], [axis === 'x' ? 38 : -30, 0]);
  const y = useTransform(p, [0, 1], [110, 0]);
  const z = useTransform(p, [0, 1], [-220, 0]);
  const opacity = useTransform(p, [0, 0.55], [0, 1]);

  if (reduce) return <div className={className}>{children}</div>;

  return (
    <div ref={ref} style={{ perspective: 1400 }} className={cn('h-full', className)}>
      <motion.div
        style={{ [axis === 'x' ? 'rotateX' : 'rotateY']: rot, y, z, opacity, transformOrigin: '50% 100%', transformStyle: 'preserve-3d' }}
        className="h-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
