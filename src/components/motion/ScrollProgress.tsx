import { useSpring } from 'motion/react';
import * as m from 'motion/react-m';
import { usePageScroll } from '@/lib/scroll';

/** Thin gold reading-progress line at the very top of the viewport. */
export default function ScrollProgress() {
  const scaleX = useSpring(usePageScroll().progress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <m.div
      aria-hidden
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[70] bg-gold"
    />
  );
}
