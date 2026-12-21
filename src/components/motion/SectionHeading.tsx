import { motion } from 'motion/react';
import SplitText from './SplitText';
import { cn } from '@/lib/utils';

interface Props {
  eyebrow: string;
  heading: string;
  subheading?: string;
  align?: 'left' | 'center';
  dark?: boolean;
  className?: string;
}

/** Eyebrow with a drawn rule, a 3D word-flip heading and a blurred-in subheading. */
export default function SectionHeading({ eyebrow, heading, subheading, align = 'left', dark = false, className }: Props) {
  const center = align === 'center';
  return (
    <div className={cn(center && 'text-center', className)}>
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7 }}
        className={cn('text-[hsl(var(--primary))] text-xs tracking-[0.35em] uppercase font-bold mb-4 flex items-center gap-3', center && 'justify-center')}
      >
        <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="inline-block w-10 h-px bg-[hsl(var(--primary))] origin-left" />
        {eyebrow}
        {center && <motion.span initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }} className="inline-block w-10 h-px bg-[hsl(var(--primary))] origin-right" />}
      </motion.p>
      <h2 className={cn('font-heading text-4xl md:text-5xl lg:text-6xl font-bold uppercase leading-[1.05] mb-5', dark ? 'text-white' : 'text-[hsl(var(--foreground))]')}>
        <SplitText text={heading} trigger="view" />
      </h2>
      {subheading && (
        <motion.p
          initial={{ opacity: 0, y: 20, filter: 'blur(6px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          style={{ whiteSpace: 'pre-line' }}
          className={cn('text-lg max-w-2xl', center && 'mx-auto', dark ? 'text-white/60' : 'text-[hsl(var(--muted-foreground))]')}
        >
          {subheading}
        </motion.p>
      )}
    </div>
  );
}
