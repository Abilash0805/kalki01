import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { mediaUrl } from '@/lib/media';
import { SKYLINE_FILL } from './Skyline';

const layers = [
  { color: '#e3b234', delay: 0.16, z: 'z-[80]' },
  { color: '#0f2f26', delay: 0.06, z: 'z-[81]' },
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
          {i === 1 && <img src={mediaUrl('logo/mark-on-dark')} alt="" className="absolute left-1/2 top-1/2 h-24 w-auto -translate-x-1/2" />}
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
