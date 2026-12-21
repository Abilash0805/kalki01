import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'motion/react';
import { useRef } from 'react';

interface Props {
  items: string[];
  baseVelocity?: number;
  className?: string;
}

/** Endless ribbon of words that speeds up, reverses and skews with scroll velocity. */
export default function VelocityMarquee({ items, baseVelocity = -2.5, className }: Props) {
  const reduce = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-2000, 0, 2000], [-5, 0, 5], { clamp: false });
  const skewX = useTransform(velocity, [-2500, 0, 2500], [12, 0, -12]);
  const x = useTransform(baseX, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * baseVelocity * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * f;
    baseX.set(baseX.get() + move);
  });

  const row = (
    <>
      {items.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="px-6 md:px-10">{t}</span>
          <span className="text-[hsl(var(--primary))] text-[0.5em]">✦</span>
        </span>
      ))}
    </>
  );

  return (
    <div className={className} aria-hidden>
      <motion.div className="flex whitespace-nowrap w-max will-change-transform" style={{ x, skewX }}>
        {row}
        {row}
        {row}
        {row}
      </motion.div>
    </div>
  );
}
