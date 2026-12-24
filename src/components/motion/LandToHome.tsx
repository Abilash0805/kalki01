import { ArrowDown } from 'lucide-react';
import { useMotionValueEvent } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import Photo from '@/components/Photo';
import { cn } from '@/lib/utils';
import { useMotionLevel } from '@/lib/motionLevel';
import { useScrollProgress } from '@/lib/scroll';
import { onContextLost } from '@/lib/webgl';
import type { PlotScene } from '@/components/three/PlotScene';

const steps = [
  { title: 'The land', text: 'Every project starts with site assessment and planning, in locations chosen for accessibility, infrastructure and future value.' },
  { title: 'The layout', text: 'Roads go in and plots are clearly demarcated. CMDA and DTCP approval details are verified and disclosed.' },
  { title: 'The foundation', text: 'We manage the complete construction of your home, from foundation to finishing.' },
  { title: 'The home', text: 'Dependable service from your first enquiry to the final handover.' },
];
/** Scroll progress at which each step's part of the model is finished. */
const marks = [0.06, 0.44, 0.69, 1.45];
const END = 1.45; // both match PlotScene: past 1, night falls and the camera goes to the door
const CALM_END = 1.2; // when calm, it ends at night with the camera still outside
const stepAt = (p: number) => (p < 0.15 ? 0 : p < 0.45 ? 1 : p < 0.7 ? 2 : 3);

/** Pictures of the model at each step, shown until the live one is ready, or in its place where 3D cannot run. */
const stills = ['land', 'layout', 'foundation', 'home', 'night'];

/** Pinned section in which scrolling turns bare land into a finished layout, in 3D. */
export default function LandToHome() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const focus = useRef<HTMLDivElement>(null);
  const scene = useRef<PlotScene | null>(null);
  const level = useMotionLevel();
  const calm = level === 'calm';
  const still = level === 'still';
  const end = calm ? CALM_END : END;
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [soon, setSoon] = useState(false); // time to fetch the stills: the opening comes first
  const [restarts, setRestarts] = useState(0); // each restart gets a fresh canvas
  const progress = useScrollProgress(section, [0, 0], [1, 1]);

  const [night, setNight] = useState(false);
  const shot = still ? 3 : night ? 4 : step;
  const [done, setDone] = useState(false); // the model is finished: nothing left to scroll for

  // Hold the open door for the last stretch before the section releases.
  const toModel = (v: number) => Math.min(end, (v / 0.96) * end);

  useMotionValueEvent(progress, 'change', (v) => {
    if (still) return;
    const p = toModel(v);
    scene.current?.setProgress(p);
    setStep(stepAt(p));
    setNight(p > 1.06);
    setDone(v > 0.93);
  });

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    const fo = focus.current;
    if (!el || !cv || !fo) return;
    let disposed = false;
    let started = false;
    let onScreen = false;
    const start = () => {
      if (started) return;
      started = true;
      Promise.all([import('@/components/three/PlotScene'), import('@/components/three/plot/assets').then((m) => m.loadPlotAssets())])
        .then(async ([{ createPlotScene }, assets]) => {
          if (disposed) return;
          const made = await createPlotScene(cv, fo, assets, still ? 1 : toModel(progress.get()), level);
          if (disposed) return made.dispose();
          scene.current = made;
          if (!still) made.setProgress(toModel(progress.get())); // the page may have moved meanwhile
          made.setActive(onScreen);
          setReady(true);
        })
        .catch(() => !disposed && setFailed(true)); // no WebGL: the stills stay
    };
    const stopWatching = onContextLost(
      cv,
      restarts,
      () => {
        setReady(false);
        setRestarts((n) => n + 1);
      },
      () => setFailed(true),
    );
    // Built once the opening has settled, or sooner if the visitor scrolls down to it; paused off screen.
    const fetchStills = window.setTimeout(() => setSoon(true), 1200);
    let idle = 0;
    const settled = window.setTimeout(() => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(start, { timeout: 2500 }); // not while the page is busy
      else start();
    }, 3000);
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSoon(true);
      start();
    }, { rootMargin: '120% 0px' });
    const seen = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      scene.current?.setActive(onScreen);
    });
    const size = new ResizeObserver(() => scene.current?.resize());
    near.observe(el);
    seen.observe(el);
    size.observe(cv);
    return () => {
      disposed = true;
      clearTimeout(fetchStills);
      clearTimeout(settled);
      if (idle) window.cancelIdleCallback(idle);
      stopWatching();
      near.disconnect();
      seen.disconnect();
      size.disconnect();
      scene.current?.dispose();
      scene.current = null;
    };
  }, [level, progress, restarts]);

  const goTo = (i: number) => {
    const el = section.current;
    if (!el || still) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + (el.offsetHeight - window.innerHeight) * Math.min(1, marks[i] / end) * 0.96, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <section ref={section} className={cn('relative transition-colors duration-1000', night ? 'bg-[#17120e]' : 'bg-cream', !still && (calm ? 'h-[500vh]' : 'h-[620vh]'))}>
      <div className={cn('grid grid-rows-[minmax(0,1fr)_auto_auto] lg:grid-rows-none lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] short:!grid-rows-1 short:!grid-cols-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden', still ? 'relative min-h-[100svh]' : 'sticky top-0 h-[100svh]')}>
        {!failed && (
          <canvas
            key={restarts}
            ref={canvas}
            role="img"
            aria-label="3D model of a residential layout being built, from bare land to finished villas"
            className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', ready ? 'opacity-100' : 'opacity-0')}
          />
        )}
        {/* Keeps the words readable once the street fills the screen */}
        <div aria-hidden className={cn('absolute inset-0 transition-opacity duration-1000 bg-[linear-gradient(to_top,#17120e_18%,rgba(23,18,14,0.85)_32%,transparent_52%)] short:!bg-[linear-gradient(to_right,#17120e_12%,rgba(23,18,14,0.82)_32%,transparent_58%)] lg:bg-[linear-gradient(to_right,#17120e_12%,rgba(23,18,14,0.82)_32%,transparent_58%)]', night ? 'opacity-100' : 'opacity-0')} />
        <div className={cn('relative z-10 order-2 lg:order-none short:!order-none flex flex-col justify-center kf-gutter lg:!pr-0 short:!pr-0 pb-5 short:!pb-14 short:pt-4 lg:py-28 transition-colors duration-700', night ? 'text-white' : 'text-ink')}>
          <h2 className="kf-h2 mb-5 lg:mb-10 short:!mb-3 short:!text-2xl">From bare land to&nbsp;your front door</h2>
          <ol className="lg:border-t border-[color-mix(in_srgb,currentColor_18%,transparent)]">
            {steps.map((s, i) => {
              const on = still || step === i;
              return (
                <li key={s.title} className={cn('lg:block lg:border-b border-[color-mix(in_srgb,currentColor_18%,transparent)]', !on && 'hidden')}>
                  <button type="button" onClick={() => goTo(i)} aria-current={!still && on ? 'step' : undefined} className="w-full text-left lg:py-4 group">
                    <span className={cn('block text-xl lg:text-2xl font-semibold tracking-[-0.02em] transition-opacity duration-300', on ? '' : 'opacity-50 group-hover:opacity-80')}>{s.title}</span>
                    <span className={cn('grid transition-[grid-template-rows,opacity] duration-500 ease-out', on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}>
                      <span className="overflow-hidden">
                        <span className="block pt-2 opacity-75 leading-relaxed max-w-md min-h-[5.2em] lg:min-h-0">{s.text}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!still && <div aria-hidden className="lg:hidden flex gap-1.5 mt-2">
            {steps.map((s, i) => <span key={s.title} className={cn('h-1 flex-1 rounded-full transition-colors duration-300', i <= step ? 'bg-gold' : night ? 'bg-white/25' : 'bg-ink/15')} />)}
          </div>}
        </div>
        {!still && <button
          type="button"
          onClick={() => goTo(Math.min(step + 1, steps.length - 1))}
          tabIndex={done ? -1 : 0}
          className={cn(
            'relative z-10 order-3 mb-5 ml-5 flex items-center gap-3 justify-self-start font-semibold sm:ml-0 sm:justify-self-center short:!absolute short:bottom-0 short:left-1/2 short:!mb-2 short:-translate-x-1/2 transition-[opacity,color] duration-500 lg:absolute lg:bottom-7 lg:left-1/2 lg:mb-0 lg:-translate-x-1/2',
            night ? 'text-white' : 'text-ink',
            done && 'pointer-events-none opacity-0',
          )}
        >
          Scroll down
          <span className="kf-nudge grid h-11 w-11 place-items-center rounded-full bg-gold text-ink"><ArrowDown aria-hidden size={20} /></span>
        </button>}
        {/* Marks out where the model sits on the full-width canvas. The stills are sized to land exactly on it */}
        <div ref={focus} aria-hidden className="pointer-events-none relative min-h-[40svh] mt-20 short:!mb-10 short:!mt-14 short:!min-h-0 lg:my-24 lg:mr-6">
          <div className={cn('absolute inset-0 [container-type:size] transition-opacity duration-500', ready && !failed && 'opacity-0 delay-300')}>
            {soon && stills.map((name, i) => (
              <Photo
                key={name}
                slot={`home3d/still-${name}`}
                sizes="(min-width: 1024px) 60vw, 104vw"
                alt=""
                width={1152}
                height={778}
                className={cn('absolute left-1/2 top-1/2 h-auto w-[calc(min(100cqw,188.4cqh)*1.0435)] max-w-none -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500', shot === i ? 'opacity-100' : 'opacity-0')}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
