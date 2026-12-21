import { useEffect } from 'react';
import { useLocation } from 'react-router';
import Lenis from 'lenis';

let lenisInstance: Lenis | null = null;

/** Inertial smooth scrolling (Lenis). Native scroll stays the source of truth, so
 *  motion's useScroll and sticky layouts keep working. Off for reduced motion and touch. */
export default function SmoothScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    document.documentElement.style.scrollBehavior = 'auto';
    const lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenisInstance = lenis;
    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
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
