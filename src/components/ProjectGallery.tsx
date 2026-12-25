import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Photo from '@/components/Photo';
import { photoSlot, projectPhotos } from '@/content/project-photos';

const round = 'grid h-12 w-12 place-items-center rounded-full bg-umber/80 text-white border border-white/30 transition-colors hover:bg-gold hover:text-ink disabled:opacity-30 disabled:pointer-events-none';

/** A project's photos: small ones that open a full-screen viewer, moved by swiping, buttons or arrow keys. */
export default function ProjectGallery({ id, name }: { id: string; name: string }) {
  const photos = projectPhotos[id] ?? [];
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);

  const go = (i: number, smooth = true) => {
    const el = strip.current;
    if (!el || i < 0 || i >= photos.length) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' });
  };

  // The photos exist only while the viewer is open: then move straight to the one that was chosen
  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    go(at, false);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!photos.length) return null;
  return (
    <section aria-labelledby="photos" className="kf-gutter pb-20 md:pb-28">
      <h2 id="photos" className="kf-h2 text-ink mb-8 md:mb-12">Photos of {name}</h2>
      <ul className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-5">
        {photos.map((p, i) => (
          <li key={p.file}>
            <button type="button" onClick={() => { setAt(i); setOpen(true); }} aria-label={`Open photo ${i + 1} of ${photos.length}: ${p.alt}`} className="group block w-full aspect-[4/3] overflow-hidden rounded-2xl md:rounded-3xl bg-cream">
              <Photo slot={photoSlot(p)} sizes="(min-width: 1024px) 30vw, 46vw" alt={p.alt} width={p.width} height={p.height} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`Photos of ${name}`}
        data-lenis-prevent
        onClose={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(at + 1);
          else if (e.key === 'ArrowLeft') go(at - 1);
          else return;
          e.preventDefault();
        }}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-[#120e0b] text-white overflow-hidden"
      >
        {open && (
          <>
            <ul ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]">
              {photos.map((p, i) => (
                <li key={p.file} className="grid h-full w-full shrink-0 snap-center snap-always place-items-center px-3 pt-20 pb-24 md:px-24">
                  <Photo slot={photoSlot(p)} sizes="100vw" alt={p.alt} width={p.width} height={p.height} loading={Math.abs(i - at) < 2 ? 'eager' : 'lazy'} className="h-full w-full min-h-0 object-contain" />
                </li>
              ))}
            </ul>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close photos" className={`${round} absolute top-4 right-4`}><X size={22} /></button>
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-5">
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous photo" className={round}><ChevronLeft size={24} /></button>
              <p aria-live="polite" className="min-w-16 text-center tabular-nums">{at + 1} of {photos.length}</p>
              <button type="button" onClick={() => go(at + 1)} disabled={at === photos.length - 1} aria-label="Next photo" className={round}><ChevronRight size={24} /></button>
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
