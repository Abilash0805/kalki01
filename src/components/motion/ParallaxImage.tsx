import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Extra classes for the image itself, e.g. object-position. */
  imgClassName?: string;
}

/** Rounded picture frame whose photo drifts slowly inside it as the page scrolls. */
export default function ParallaxImage({ src, alt, className, imgClassName }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-6%', '6%']);
  return (
    <div ref={ref} className={cn('relative overflow-hidden rounded-3xl bg-cream', className)}>
      <motion.img src={src} alt={alt} loading="lazy" style={{ y, scale: 1.13 }} className={cn('absolute inset-0 h-full w-full object-cover', imgClassName)} />
    </div>
  );
}
