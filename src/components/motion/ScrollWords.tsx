import { useTransform, type MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { useMotionLevel } from '@/lib/motionLevel';
import { useScrollProgress } from '@/lib/scroll';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  return <m.span style={{ opacity }}>{children} </m.span>;
}

/** Paragraph that inks in word by word as it is scrolled through. */
export default function ScrollWords({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const still = useMotionLevel() === 'still';
  const progress = useScrollProgress(ref, [0, 0.85], [1, 0.5]);
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {still ? text : words.map((w, i) => <Word key={i} progress={progress} range={[i / words.length, (i + 1) / words.length]}>{w}</Word>)}
    </p>
  );
}
