import { useEffect } from 'react';
import { useLocation } from 'react-router';
import Lenis from 'lenis';
import { cancelFrame, frame, type FrameData } from 'motion/react';

let lenisInstance: Lenis | null = null;

/** Inertial smooth scrolling (Lenis). Native scroll stays the source of truth, so
 *  motion's useScroll and sticky layouts keep working. Off for reduced motion and touch. */
export default function SmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    document.documentElement.style.scrollBehavior = 'auto';
    // Lerp-based inertia: every wheel tick glides toward its target instead of
    // running a fixed-length tween, which removes the stop-start feel.
    const lenis = new Lenis({ lerp: 0.07, wheelMultiplier: 0.9, touchMultiplier: 1.4, smoothWheel: true });
    lenisInstance = lenis;
    // Drive Lenis from motion's own frame loop so scroll position and every
    // scroll-linked animation update in the same frame (no one-frame lag/jitter).
    const update = (data: FrameData) => lenis.raf(data.timestamp);
    frame.update(update, true);
    return () => {
      cancelFrame(update);
      lenis.destroy();
      lenisInstance = null;
      document.documentElement.style.scrollBehavior = '';
    };
  }, []);

  useEffect(() => {
    lenisInstance?.scrollTo(0, { immediate: true, force: true });
    // Page height changes on navigation; let Lenis re-measure.
    const id = window.setTimeout(() => lenisInstance?.resize(), 200);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
