import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { mediaSize, mediaUrl } from '@/lib/media';

interface Props {
  /** Image slot from src/lib/media.ts. */
  slot: string;
  alt: string;
  className?: string;
}

/** Rounded picture that is always shown whole: the frame takes the photo's own shape, so
 *  signs and logos near an edge are never cut off. It drifts slightly as the page scrolls. */
export default function PhotoFrame({ slot, alt, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [24, -24]);
  const [width, height] = mediaSize(slot);
  return (
    <div ref={ref} className={className}>
      <motion.img src={mediaUrl(slot)} alt={alt} width={width} height={height} loading="lazy" style={{ y }} className="block h-auto w-full rounded-3xl bg-cream" />
    </div>
  );
}
