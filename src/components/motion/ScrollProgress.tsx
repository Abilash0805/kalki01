import { motion, useScroll, useSpring } from 'motion/react';

/** Thin gold reading-progress line at the very top of the viewport. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[70] bg-gradient-to-r from-[#b8860b] via-[#f5df1f] to-[#e8c10d] shadow-[0_0_12px_rgba(245,223,31,0.6)]"
    />
  );
}
