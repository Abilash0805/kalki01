import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { mediaUrl } from '@/lib/media';
import { useMotionLevel } from '@/lib/motionLevel';
import { SKYLINE_FILL } from './Skyline';

const layers = [
  { color: '#e3b234', delay: 0.1, z: 'z-[80]' },
  { color: '#1d1815', delay: 0, z: 'z-[81]' },
];

/** Route change: a street of rooftops covers the screen and sinks away to reveal
 *  the new page. Skipped on the very first render. When calm, the logo shows
 *  for a moment and fades instead. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const level = useMotionLevel();
  const [initialPath] = useState(pathname);
  const [navigated, setNavigated] = useState(false);
  useEffect(() => {
    if (pathname !== initialPath) setNavigated(true);
  }, [pathname, initialPath]);
  // The big logo is only seen when changing page: fetch it once the first page has settled
  useEffect(() => {
    const id = window.setTimeout(() => { new Image().src = mediaUrl('logo/mark-on-dark'); }, 3000);
    return () => window.clearTimeout(id);
  }, []);
  const isFirst = !navigated && pathname === initialPath;

  return (
    <div key={pathname} className="relative">
      {!isFirst && level === 'full' && layers.map((l, i) => (
        <motion.div
          key={l.color}
          aria-hidden
          className={`fixed inset-x-0 bottom-0 top-[-13.5vw] pointer-events-none ${l.z}`}
          initial={{ y: '0%' }}
          animate={{ y: '101%', transitionEnd: { display: 'none' } }}
          transition={{ duration: 0.85, delay: l.delay, ease: [0.76, 0, 0.24, 1] }}
        >
          <svg viewBox="0 0 1200 162" className="block w-full -mb-px"><path d={SKYLINE_FILL} fill={l.color} /></svg>
          <div className="h-full" style={{ background: l.color }} />
          {i === 1 && <img src={mediaUrl('logo/mark-on-dark')} alt="" width={900} height={488} className="absolute left-1/2 top-[calc(50%+6.75vw)] h-auto w-[min(82vw,46rem)] max-w-none -translate-x-1/2 -translate-y-1/2" />}
        </motion.div>
      ))}
      {!isFirst && level === 'calm' && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[81] grid place-items-center bg-umber pointer-events-none"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0, transitionEnd: { display: 'none' } }}
          transition={{ duration: 0.7, delay: 0.45, ease: 'easeInOut' }}
        >
          <img src={mediaUrl('logo/mark-on-dark')} alt="" width={900} height={488} className="h-auto w-[min(82vw,46rem)]" />
        </motion.div>
      )}
      {/* Links to a spot on the page don't slide, so the browser scrolls to the right place */}
      <motion.div
        initial={isFirst ? false : { opacity: 0, y: hash ? 0 : 60 }}
        animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
