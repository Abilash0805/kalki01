import { frame, motionValue, type MotionValue } from 'motion/react';
import { useLayoutEffect, useState, type RefObject } from 'react';

/** Where a scroll range starts or ends: [point on the element, point on the screen], each 0 (top) to 1 (bottom). */
type Edge = [number, number];

interface Track {
  ref: RefObject<HTMLElement | null>;
  edges: [Edge, Edge];
  value: MotionValue<number>;
  from: number;
  to: number;
}

/* Positions are measured only when the page changes shape. While scrolling, one number is read per
   frame, so the browser is never made to lay the page out again. */
const tracks = new Set<Track>();
const pageY = motionValue(0);
const pageProgress = motionValue(0);
let pageEnd = 0;
let seen = -1; // scroll position already passed on; -1 after a new measurement
let users = 0;
let shape: ResizeObserver | undefined;

const share = (v: number, a: number, b: number) => (b > a ? Math.min(1, Math.max(0, (v - a) / (b - a))) : v >= b ? 1 : 0);

/** Passes the scroll position on to everything that follows it. */
export function syncScroll() {
  const y = window.scrollY;
  if (y === seen) return;
  seen = y;
  pageY.set(y);
  pageProgress.set(share(y, 0, pageEnd));
  for (const t of tracks) t.value.set(share(y, t.from, t.to));
}

function measure() {
  const view = document.documentElement.clientHeight;
  pageEnd = document.documentElement.scrollHeight - view;
  for (const t of tracks) {
    const el = t.ref.current;
    if (!el) continue;
    // Not getBoundingClientRect: that would count elements that are sliding in where they are now
    let top = 0;
    for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) top += at.offsetTop;
    [t.from, t.to] = t.edges.map(([on, screen]) => top + on * el.offsetHeight - screen * view);
  }
  seen = -1;
}
const onShape = () => {
  frame.read(measure);
  frame.preUpdate(syncScroll);
};
const onScroll = () => frame.preUpdate(syncScroll);

function watch() {
  if (users++ === 0) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onShape);
    shape = new ResizeObserver(onShape);
    shape.observe(document.body);
  }
  onShape();
  return () => {
    if (--users) return;
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onShape);
    shape?.disconnect();
  };
}

/** How far the page is scrolled: in pixels, and from 0 to 1. */
export function usePageScroll() {
  useLayoutEffect(watch, []);
  return { y: pageY, progress: pageProgress };
}

/** Goes from 0 to 1 as an element is scrolled from the first edge to the second. */
export function useScrollProgress(ref: RefObject<HTMLElement | null>, start: Edge, end: Edge) {
  const [value] = useState(() => motionValue(0));
  const [s0, s1] = start;
  const [e0, e1] = end;
  useLayoutEffect(() => {
    const track: Track = { ref, edges: [[s0, s1], [e0, e1]], value, from: 0, to: 0 };
    tracks.add(track);
    const stop = watch();
    return () => {
      tracks.delete(track);
      stop();
    };
  }, [ref, value, s0, s1, e0, e1]);
  return value;
}
