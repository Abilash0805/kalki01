import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useState } from 'react';
import { mediaUrl } from '@/lib/media';

const KEY = 'kf_intro_seen';

/** First-visit intro: logo rises, a counter runs to 100, then the curtain splits
 *  open in 3D. Shown once per browser session; skipped for reduced motion. */
export default function Preloader() {
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    try {
      return !sessionStorage.getItem(KEY);
    } catch {
      return false;
    }
  });
  const count = useMotionValue(0);
  const rounded = useTransform(count, (v) => String(Math.round(v)).padStart(3, '0'));
  const bar = useTransform(count, [0, 100], [0, 1]);

  useEffect(() => {
    if (!show) return;
    document.documentElement.style.overflow = 'hidden';
    const controls = animate(count, 100, { duration: 1.5, ease: [0.65, 0, 0.35, 1] });
    const id = window.setTimeout(() => {
      try {
        sessionStorage.setItem(KEY, '1');
      } catch {
        /* ignore */
      }
      setShow(false);
      document.documentElement.style.overflow = '';
    }, 1850);
    return () => {
      controls.stop();
      window.clearTimeout(id);
      document.documentElement.style.overflow = '';
    };
  }, [show, count]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="preloader" className="fixed inset-0 z-[100] pointer-events-auto" style={{ perspective: 1200 }} exit={{ transition: { duration: 1.1 } }}>
          {/* Two curtain halves fold away in 3D */}
          {(['top', 'bottom'] as const).map((side) => (
            <motion.div
              key={side}
              className="absolute left-0 right-0 h-1/2 bg-[hsl(var(--footer-bg))]"
              style={{ [side]: 0, transformOrigin: side === 'top' ? '50% 0%' : '50% 100%' }}
              exit={{ rotateX: side === 'top' ? 90 : -90, opacity: 0.2, transition: { duration: 1, ease: [0.76, 0, 0.24, 1] } }}
            />
          ))}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-8"
            exit={{ opacity: 0, scale: 0.92, filter: 'blur(6px)', transition: { duration: 0.45 } }}
          >
            <motion.img
              src={mediaUrl('logo/horizontal')}
              alt=""
              className="max-h-32 md:max-h-40 w-auto"
              initial={{ opacity: 0, y: 30, rotateX: -70, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, rotateX: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            />
            <div className="w-48 md:w-64">
              <div className="h-px bg-white/15 overflow-hidden">
                <motion.div className="h-full bg-gradient-to-r from-[#b8860b] to-[#f5df1f] origin-left" style={{ scaleX: bar }} />
              </div>
              <div className="mt-3 flex justify-between text-[10px] tracking-[0.35em] uppercase text-white/50 font-semibold">
                <span>Building Trust</span>
                <motion.span className="tabular-nums text-[#e8c10d]">{rounded}</motion.span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
