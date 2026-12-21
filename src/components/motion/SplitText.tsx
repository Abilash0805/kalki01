import { motion, type Variants } from 'motion/react';
import type { CSSProperties } from 'react';

interface SplitTextProps {
  text: string;
  className?: string;
  style?: CSSProperties;
  /** Delay before the first word, in seconds. */
  delay?: number;
  /** Animate on mount (default) or when scrolled into view. */
  trigger?: 'mount' | 'view';
  stagger?: number;
}

const word: Variants = {
  hidden: { y: '110%', rotateX: -80, opacity: 0 },
  visible: { y: '0%', rotateX: 0, opacity: 1, transition: { duration: 0.95, ease: [0.16, 1, 0.3, 1] } },
};

/** Word-by-word 3D flip-up reveal. Keeps line breaks from `\n`, and the full
 *  string for screen readers. */
export default function SplitText({ text, className, style, delay = 0, trigger = 'mount', stagger = 0.07 }: SplitTextProps) {
  const lines = text.split('\n');
  const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } };
  const triggerProps =
    trigger === 'mount'
      ? { initial: 'hidden', animate: 'visible' }
      : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, margin: '-60px' } };

  return (
    <motion.span {...triggerProps} variants={container} className={className} style={{ display: 'block', ...style }} aria-label={text}>
      {lines.map((line, li) => (
        <span key={li} aria-hidden className="block">
          {line.split(' ').map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]" style={{ perspective: 600 }}>
              <motion.span variants={word} className="inline-block origin-bottom will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
                {w}
              </motion.span>
              {wi < line.split(' ').length - 1 && '\u00A0'}
            </span>
          ))}
        </span>
      ))}
    </motion.span>
  );
}
