import { Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

/** One track for each page. A replaced track needs a new file name: browsers keep the old one for days. */
const tracks: Record<string, string> = {
  '/': '/audio/home-2.mp3',
  '/about': '/audio/about.mp3',
  '/services': '/audio/services.mp3',
  '/projects': '/audio/projects.mp3',
  '/why-us': '/audio/why-us.mp3',
  '/contact': '/audio/contact.mp3',
};
const VOLUME = 0.55;
const KEY = 'kf_music';
/** Browsers count these as the visitor using the page; scrolling is not among them. */
const gestures = ['pointerup', 'touchend', 'click', 'keydown'] as const;

const load = () => {
  try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; }
};
const save = (on: boolean) => {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private browsing: just not remembered */ }
};

/** Background music with a button to silence it, which is remembered. It starts by itself where the
 *  browser allows sound straight away; the others wait for the first tap, click or key. */
export default function PageMusic() {
  const { pathname } = useLocation();
  const track = pathname.startsWith('/projects/') ? tracks['/projects'] : tracks[pathname.replace(/(.)\/$/, '$1')];
  const audio = useRef<HTMLAudioElement | null>(null); // one player for all pages: iPhones unlock sound per player
  const button = useRef<HTMLButtonElement>(null);
  const [wanted, setWanted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);

  useEffect(() => {
    const a = new Audio();
    a.loop = true;
    a.preload = 'none';
    a.volume = VOLUME;
    const update = () => {
      setPlaying(!a.paused);
      if (!a.paused) setPlayed(true);
    };
    a.addEventListener('playing', update);
    a.addEventListener('pause', update);
    audio.current = a;
    setWanted(load());
    return () => {
      a.pause();
      a.removeAttribute('src');
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    if (!track || !wanted) return a.pause();
    if (a.getAttribute('src') !== track) a.src = track;

    const play = () => {
      if (!document.hidden) a.play().then(stopWaiting, () => {}); // refused: keep waiting for a tap
    };
    const onGesture = (e: Event) => {
      if (!button.current?.contains(e.target as Node)) play(); // the button does its own work
    };
    const stopWaiting = () => gestures.forEach((g) => window.removeEventListener(g, onGesture, true));
    const onVisibility = () => (document.hidden ? a.pause() : play());
    gestures.forEach((g) => window.addEventListener(g, onGesture, true));
    document.addEventListener('visibilitychange', onVisibility);
    play();
    return () => {
      stopWaiting();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [track, wanted]);

  if (!track) return null;
  const turn = (on: boolean) => {
    setWanted(on);
    save(on);
    if (on) audio.current?.play().catch(() => {});
    else audio.current?.pause();
  };
  const toggle = () => turn(!playing);
  const invite = wanted && !playing && !played; // until it has played once, say what the button is for
  const Icon = playing ? Volume2 : VolumeX;
  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      aria-label={playing ? 'Turn music off' : 'Play music'}
      title={playing ? 'Turn music off' : 'Play music'}
      className="group fixed bottom-0 right-0 z-30 grid h-11 min-w-11 place-items-center px-2"
    >
      {/* Small to look at; the button around it stays big enough for a thumb */}
      <span className="flex h-7 min-w-7 items-center justify-center gap-1.5 rounded-full border border-gold/60 bg-umber text-gold transition-colors duration-300 group-hover:bg-gold group-hover:text-ink">
        <Icon size={13} aria-hidden className={invite ? 'ml-2.5' : undefined} />
        {invite && <span className="mr-3 text-xs font-medium">Play music</span>}
      </span>
    </button>
  );
}
