import { useEffect, useLayoutEffect } from 'react';
import { useLocation } from 'react-router';
import type Lenis from 'lenis';
import { cancelFrame, frame, type FrameData } from 'motion/react';
import { syncScroll } from '@/lib/scroll';

let lenisInstance: Lenis | null = null;

/** Inertial smooth scrolling for a mouse or trackpad (Lenis). Native scroll stays the source of truth, so
 *  sticky layouts keep working. Phones and tablets already scroll smoothly and never load it:
 *  its touch listeners would make every swipe wait for the page's code. */
export default function SmoothScroll() {
  const { key } = useLocation();

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let gone = false;
    let stop = () => {};
    import('lenis').then(({ default: Lenis }) => {
      if (gone) return;
      // Lerp-based inertia: every wheel tick glides toward its target instead of
      // running a fixed-length tween, which removes the stop-start feel.
      const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true });
      lenisInstance = lenis;
      // Moves the page and everything that follows the scroll in the same frame (no lag or jitter)
      const update = (data: FrameData) => {
        lenis.raf(data.timestamp);
        if (lenis.isScrolling) syncScroll();
      };
      frame.update(update, true);
      stop = () => {
        cancelFrame(update);
        lenis.destroy();
        lenisInstance = null;
      };
    }, () => {}); // without it the page scrolls as the browser does
    return () => {
      gone = true;
      stop();
    };
  }, []);

  // ScrollRestoration, just before this in RootLayout, has moved to the right place on the new page: carry on from there.
  // At once, not in a later effect: a glide still running from the old page would first move the new one along.
  // What is left of a trackpad swipe is ignored while the new page is being uncovered.
  useLayoutEffect(() => {
    const lenis = lenisInstance;
    if (!lenis) return;
    lenis.resize();
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    lenis.stop();
    const id = window.setTimeout(() => lenis.start(), 600);
    return () => {
      window.clearTimeout(id);
      lenis.start();
    };
  }, [key]);

  return null;
}
