import { useReducedMotion } from 'motion/react';

/** full: everything. calm: gentle movement only. still: finished pictures, nothing moves. */
export type MotionLevel = 'full' | 'calm' | 'still';

const isAppleTouch = () =>
  typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)); // iPads call themselves Macs

/** How much should move. Visitors who ask their device for reduced motion get the still
 *  version, except on iPhones and iPads, where they get the calm one. */
export function useMotionLevel(): MotionLevel {
  const reduce = useReducedMotion();
  if (!reduce) return 'full';
  return isAppleTouch() ? 'calm' : 'still';
}
