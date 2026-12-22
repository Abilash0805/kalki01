import { motion, type Variants } from 'motion/react';

interface SplitTextProps {
  text: string;
  className?: string;
  /** Delay before the first word, in seconds. */
  delay?: number;
}

const word: Variants = {
  hidden: { y: '105%' },
  visible: { y: '0%', transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } },
};

/** Headline whose words slide up from behind a mask on page load. */
export default function SplitText({ text, className, delay = 0 }: SplitTextProps) {
  const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: delay } } };
  return (
    <motion.span initial="hidden" animate="visible" variants={container} className={className} style={{ display: 'block' }}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((w, i, all) => (
        <span key={i} aria-hidden>
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pr-[0.04em] -mr-[0.04em]">
            <motion.span variants={word} className="inline-block">{w}</motion.span>
          </span>
          {i < all.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  );
}
