import { motion, type Variants } from 'motion/react';
import { useMotionLevel } from '@/lib/motionLevel';

interface SplitTextProps {
  text: string;
  className?: string;
  /** Delay before the first word, in seconds. */
  delay?: number;
  /** Wait until the headline scrolls into view instead of playing on load. */
  inView?: boolean;
}

const word: Variants = {
  hidden: { y: '105%', rotateX: -75 },
  visible: { y: '0%', rotateX: 0, transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] } },
};

/** When calm, the words fade in where they stand. */
const calmWord: Variants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.9, ease: 'easeOut' } } };

/** Headline whose words tip up into place from behind a mask. */
export default function SplitText({ text, className, delay = 0, inView = false }: SplitTextProps) {
  const calm = useMotionLevel() === 'calm';
  const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: delay } } };
  const play = inView ? { whileInView: 'visible', viewport: { once: true, amount: 0.6 } } : { animate: 'visible' };
  return (
    <motion.span initial="hidden" {...play} variants={container} className={className} style={{ display: 'block' }}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((w, i, all) => (
        <span key={i} aria-hidden>
          <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pr-[0.04em] -mr-[0.04em] [perspective:600px]">
            <motion.span variants={calm ? calmWord : word} className="inline-block origin-bottom">{w}</motion.span>
          </span>
          {i < all.length - 1 && ' '}
        </span>
      ))}
    </motion.span>
  );
}
