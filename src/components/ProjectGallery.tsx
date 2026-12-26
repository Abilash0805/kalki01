import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { useEffect, useRef, useState, type RefObject } from 'react';
import Photo from '@/components/Photo';
import type { projects } from '@/content';
import { photoSlot, projectPhotos } from '@/content/project-photos';
import { mediaSize } from '@/lib/media';
import { cn } from '@/lib/utils';

type Project = (typeof projects)['items'][number];

const round = 'grid h-12 w-12 place-items-center rounded-full bg-umber/80 text-white border border-white/30 transition-colors hover:bg-gold hover:text-ink disabled:opacity-30 disabled:pointer-events-none';

/** Moves a row of full-width pictures to one of them. */
function slide(strip: RefObject<HTMLElement | null>, i: number, smooth = false) {
  const el = strip.current;
  if (!el) return;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollTo({ left: i * el.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' });
}
const shown = (el: HTMLElement) => Math.round(el.scrollLeft / el.clientWidth);

/** A project's poster. With photos (src/content/project-photos.ts) it becomes the first of a set: small pictures
 *  beside a large one, as in online shops, and a full-screen view of each. */
export default function ProjectGallery({ project: p, eager }: { project: Project; eager?: boolean }) {
  const [width, height] = mediaSize(p.image_slot);
  const poster = { slot: p.image_slot, alt: `${p.name} project poster, ${p.location}`, width, height };
  const photos = [poster, ...(projectPhotos[p.id] ?? []).map((f) => ({ slot: photoSlot(f), alt: f.alt, width: f.width, height: f.height }))];
  // A photo close to the poster's shape fills the frame, losing a sliver; others are shown whole, with the page behind them.
  // The full view never crops
  const fit = (f: { width: number; height: number }) => {
    const wider = Math.log(f.width / f.height / (width / height));
    return Math.abs(wider) < 0.2 ? 'h-full w-full object-cover' : wider > 0 ? 'h-auto w-full' : 'h-full w-auto';
  };
  const dialog = useRef<HTMLDialogElement>(null);
  const main = useRef<HTMLUListElement>(null);
  const full = useRef<HTMLUListElement>(null);
  const thumbs = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);

  // The large copies exist only while the full view is open: then move straight to the chosen one
  useEffect(() => {
    if (!open) return;
    dialog.current?.showModal();
    slide(full, at);
    document.documentElement.style.overflow = 'hidden';
    return () => { document.documentElement.style.overflow = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Keep the chosen small picture in sight, without moving the page. Not while the mouse is on the list:
  // it would slide another picture under the mouse, which would then be chosen, and so on
  useEffect(() => {
    const list = thumbs.current;
    const el = list?.children[at] as HTMLElement | undefined;
    if (!list || !el || list.matches(':hover')) return;
    list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, top: el.offsetTop - (list.clientHeight - el.offsetHeight) / 2, behavior: 'smooth' });
  }, [at]);

  if (photos.length === 1) {
    return <Photo {...poster} sizes="(min-width: 1024px) 46vw, 92vw" loading={eager ? 'eager' : 'lazy'} className="lg:sticky lg:top-28 h-auto w-full rounded-3xl" />;
  }

  const go = (i: number) => i >= 0 && i < photos.length && slide(full, i, true);
  return (
    <div role="group" aria-label={`Photos of ${p.name}`} className="min-w-0 lg:sticky lg:top-28">
      <div className="relative flex flex-col-reverse gap-3 md:block md:pl-[5.25rem]">
        <ul ref={thumbs} data-lenis-prevent className="relative flex gap-2.5 overflow-auto p-0.5 [scrollbar-width:none] md:absolute md:inset-y-0 md:left-0 md:flex-col">
          {photos.map((f, i) => (
            <li key={f.slot} className="shrink-0">
              <button
                type="button"
                onClick={() => slide(main, i)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && slide(main, i)}
                aria-label={`Show photo ${i + 1} of ${photos.length}: ${f.alt}`}
                aria-current={i === at || undefined}
                className={cn('block h-16 w-16 overflow-hidden rounded-xl bg-white ring-2 transition-shadow duration-200', i === at ? 'ring-gold' : 'ring-ink/15 hover:ring-ink/40')}
              >
                <Photo {...f} alt="" sizes="64px" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setOpen(true)} aria-label={`See photo ${at + 1} of ${photos.length} in full view`} className="block w-full cursor-zoom-in overflow-hidden rounded-3xl" style={{ aspectRatio: `${width} / ${height}` }}>
          <ul ref={main} onScroll={(e) => setAt(shown(e.currentTarget))} className="flex h-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none]">
            {photos.map((f, i) => (
              <li key={f.slot} className="grid h-full w-full shrink-0 snap-center snap-always place-items-center">
                <Photo {...f} sizes="(min-width: 1024px) 42vw, 92vw" loading={eager && !i ? 'eager' : 'lazy'} className={cn('min-h-0 rounded-3xl', fit(f))} />
              </li>
            ))}
          </ul>
        </button>
      </div>
      <button type="button" onClick={() => setOpen(true)} tabIndex={-1} aria-hidden className="mx-auto mt-3 flex items-center gap-2 py-1 text-ink/75 underline-offset-4 hover:text-ink hover:underline md:translate-x-10">
        <Expand size={16} /> See full view
      </button>

      <dialog
        ref={dialog}
        aria-label={`Photos of ${p.name}`}
        data-lenis-prevent
        onClose={() => { setOpen(false); slide(main, at); }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(at + 1);
          else if (e.key === 'ArrowLeft') go(at - 1);
          else return;
          e.preventDefault();
        }}
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-white/25 backdrop-blur-lg backdrop:bg-transparent text-ink overflow-hidden"
      >
        {open && (
          <>
            <ul ref={full} onScroll={(e) => setAt(shown(e.currentTarget))} className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-contain [scrollbar-width:none]">
              {photos.map((f, i) => (
                <li key={f.slot} className="grid h-full w-full shrink-0 snap-center snap-always place-items-center px-3 pt-20 pb-24 md:px-24">
                  <Photo {...f} sizes="100vw" loading={Math.abs(i - at) < 2 ? 'eager' : 'lazy'} className="h-full w-full min-h-0 object-contain" />
                </li>
              ))}
            </ul>
            <button type="button" autoFocus onClick={() => dialog.current?.close()} aria-label="Close photos" className={`${round} absolute top-4 right-4`}><X size={22} /></button>
            <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-5">
              <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous photo" className={round}><ChevronLeft size={24} /></button>
              <p aria-live="polite" className="min-w-24 rounded-full bg-white/85 px-4 py-1.5 text-center tabular-nums">{at + 1} of {photos.length}</p>
              <button type="button" onClick={() => go(at + 1)} disabled={at === photos.length - 1} aria-label="Next photo" className={round}><ChevronRight size={24} /></button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
