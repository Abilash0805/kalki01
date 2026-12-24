import { useReducedMotion, useTransform } from 'motion/react';
import { useRef } from 'react';
import Photo from '@/components/Photo';
import { mediaSize } from '@/lib/media';
import { useScrollProgress } from '@/lib/scroll';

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
  const progress = useScrollProgress(ref, [0, 1], [1, 0]);
  const y = useTransform(progress, [0, 1], reduce ? [0, 0] : [24, -24]);
  const [width, height] = mediaSize(slot);
  return (
    <div ref={ref} className={className}>
      <Photo slot={slot} sizes="(min-width: 1024px) 46vw, 92vw" alt={alt} width={width} height={height} loading="lazy" style={{ y }} className="block h-auto w-full rounded-3xl bg-cream" />
    </div>
  );
}
