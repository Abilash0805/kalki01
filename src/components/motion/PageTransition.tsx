import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { mediaUrl } from '@/lib/media';
import { SKYLINE_FILL } from './Skyline';

const layers = [
  { color: '#e3b234', delay: 0.16, z: 'z-[80]' },
  { color: '#1d1815', delay: 0.06, z: 'z-[81]' },
];

/** Route change: a street of rooftops covers the screen and sinks away to reveal
 *  the new page. Skipped on the very first render. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const reduce = useReducedMotion();
  const [initialPath] = useState(pathname);
  const [navigated, setNavigated] = useState(false);
  useEffect(() => {
    if (pathname !== initialPath) setNavigated(true);
  }, [pathname, initialPath]);
  const isFirst = !navigated && pathname === initialPath;

  return (
    <div key={pathname} className="relative">
      {!isFirst && !reduce && layers.map((l, i) => (
        <motion.div
          key={l.color}
          aria-hidden
          className={`fixed inset-x-0 bottom-0 top-[-13.5vw] pointer-events-none ${l.z}`}
          initial={{ y: '0%' }}
          animate={{ y: '101%', transitionEnd: { display: 'none' } }}
          transition={{ duration: 0.95, delay: l.delay, ease: [0.76, 0, 0.24, 1] }}
        >
          <svg viewBox="0 0 1200 162" className="block w-full -mb-px"><path d={SKYLINE_FILL} fill={l.color} /></svg>
          <div className="h-full" style={{ background: l.color }} />
          {i === 1 && <img src={mediaUrl('logo/mark-on-dark')} alt="" width={900} height={488} className="absolute left-1/2 top-[calc(50%+6.75vw)] h-auto w-[min(82vw,46rem)] max-w-none -translate-x-1/2 -translate-y-1/2" />}
        </motion.div>
      ))}
      {/* Links to a spot on the page don't slide, so the browser scrolls to the right place */}
      <motion.div
        initial={isFirst ? false : { opacity: 0, y: hash ? 0 : 60 }}
        animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
        transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
