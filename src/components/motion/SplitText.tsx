import type { Variants } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';
import { useMotionLevel } from '@/lib/motionLevel';
import { cn } from '@/lib/utils';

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
  const words = (draw: (w: string, i: number) => ReactNode) =>
    text.split(' ').map((w, i) => (
      <span key={i}>
        <span className="inline-block overflow-hidden align-bottom pb-[0.14em] -mb-[0.14em] pr-[0.04em] -mr-[0.04em] [perspective:600px]">{draw(w, i)}</span>
        {' '}
      </span>
    ));
  // An opening headline is moved by CSS alone, so it plays at once instead of waiting for the site's code to arrive
  if (!inView) {
    return <span className={cn('block', className)}>{words((w, i) => <span className="kf-word" style={{ animationDelay: `${(delay + i * 0.06).toFixed(2)}s` }}>{w}</span>)}</span>;
  }
  const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: delay } } };
  return (
    <m.span initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.6 }} variants={container} className={cn('block', className)}>
      {words((w) => <m.span variants={calm ? calmWord : word} className="inline-block origin-bottom">{w}</m.span>)}
    </m.span>
  );
}
