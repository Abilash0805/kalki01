import { useSpring, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { useMotionLevel } from '@/lib/motionLevel';
import { useScrollProgress } from '@/lib/scroll';

/** Roofline of a street: villas, apartment blocks and a crane, 1200 wide. */
export const SKYLINE =
  'M0 160V120H60V96L110 66L160 96V120H200V54H290V160M290 84H350V40H430V160M430 104L490 70L550 104V160M550 62H590V20H680V160M680 92H740V160M740 108L800 72L860 108V160M860 48H950V160M950 88H1000V30H1070V160M1070 112L1125 80L1180 112V160H1200';
export const SKYLINE_FILL =
  'M0 162V120H60V96L110 66L160 96V120H200V54H290V84H350V40H430V104L490 70L550 104V62H590V20H680V92H740V108L800 72L860 108V48H950V88H1000V30H1070V112L1125 80L1180 112V130H1200V162Z';

/** The roofline drawing itself in one stroke as it scrolls into view. */
export default function Skyline({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useMotionLevel() === 'still';
  const progress = useScrollProgress(ref, [0, 1], [1, 0.75]);
  const drawn = useSpring(useTransform(progress, [0, 1], [still ? 1 : 0, 1]), { stiffness: 90, damping: 26 });
  return (
    <div ref={ref} aria-hidden className={className}>
      <svg viewBox="0 0 1200 162" preserveAspectRatio="xMidYMax slice" fill="none" className="block h-full w-full">
        <m.path d={SKYLINE} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" style={{ pathLength: drawn }} />
      </svg>
    </div>
  );
}
