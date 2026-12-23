import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { mediaUrl } from '@/lib/media';

/** Set on <html> by the script in index.html, before anything is drawn, when this visit should open with the welcome. */
const FLAG = 'kf-welcome';

/** Opening screen, shown once per visit. Browsers allow sound only after a click or tap, and this asks for it. */
export default function Welcome({ onEnter }: { onEnter: (music: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const enterButton = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(document.documentElement.classList.contains(FLAG)), []);

  useEffect(() => {
    if (!open) return;
    const page = document.getElementById('app');
    page?.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';
    enterButton.current?.focus({ preventScroll: true });
    return () => {
      page?.removeAttribute('inert');
      document.body.style.overflow = '';
    };
  }, [open]);

  if (typeof document === 'undefined') return null;
  const enter = (music: boolean) => {
    try { sessionStorage.setItem(FLAG, 'seen'); } catch { /* private browsing: it may show again */ }
    document.documentElement.classList.remove(FLAG);
    setOpen(false);
    onEnter(music);
  };
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to Kalki Foundations"
          data-lenis-prevent
          onClick={() => enter(true)}
          onKeyDown={(e) => e.key === 'Escape' && enter(true)}
          initial={false}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          className="fixed inset-0 z-[10000] flex cursor-pointer flex-col items-center justify-center gap-10 bg-umber bg-[radial-gradient(70%_60%_at_50%_40%,rgba(232,193,13,0.16),transparent_70%)] px-6 text-center text-white"
        >
          <motion.img
            src={mediaUrl('logo/full-on-dark')}
            alt="Kalki Foundations. Building trust, creating legacy"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="h-auto max-h-[48svh] w-[min(80vw,30rem)] object-contain"
          />
          <div className="flex flex-col items-center gap-4">
            <button ref={enterButton} type="button" className="kf-btn kf-btn-gold !px-12">Enter</button>
            <button
              type="button"
              data-no-music
              onClick={(e) => { e.stopPropagation(); enter(false); }}
              className="min-h-11 px-4 text-sm text-white/75 underline underline-offset-4 transition-colors hover:text-white"
            >
              Enter without music
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
