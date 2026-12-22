import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';
import { useLocation } from 'react-router';

/** Route change: a green panel sweeps up off the screen while the new page
 *  eases up. Skipped on the very first render. */
export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const [initialPath] = useState(pathname);
  const [navigated, setNavigated] = useState(false);
  useEffect(() => {
    if (pathname !== initialPath) setNavigated(true);
  }, [pathname, initialPath]);
  const isFirst = !navigated && pathname === initialPath;

  return (
    <div key={pathname} className="relative">
      {!isFirst && (
        <motion.div
          aria-hidden
          className="fixed inset-0 z-[80] pointer-events-none bg-[hsl(var(--footer-bg))] origin-top"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
        >
        </motion.div>
      )}
      <motion.div
        initial={isFirst ? false : { opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0, transitionEnd: { transform: 'none' } }}
        transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </div>
  );
}
