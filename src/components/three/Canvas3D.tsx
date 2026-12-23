import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useMotionLevel, type MotionLevel } from '@/lib/motionLevel';
import { cn } from '@/lib/utils';
import { onContextLost, supports3D } from '@/lib/webgl';

interface Scene {
  dispose(): void;
}

interface Canvas3DProps {
  /** Loads the scene's code and starts it. Read once, when the canvas mounts. */
  create: (canvas: HTMLCanvasElement, level: MotionLevel) => Promise<Scene>;
  className?: string;
  /** Shown instead when the browser cannot draw 3D. */
  fallback?: ReactNode;
}

/** Decorative 3D canvas: fades in once its scene is ready and cleans up after itself. */
export default function Canvas3D({ create, className, fallback = null }: Canvas3DProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const make = useRef(create);
  const level = useMotionLevel();
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>(() => (supports3D() ? 'loading' : 'failed'));

  const [restarts, setRestarts] = useState(0); // each restart gets a fresh canvas

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    let scene: Scene | undefined;
    const stopWatching = onContextLost(
      canvas,
      restarts,
      () => {
        setState('loading');
        setRestarts((n) => n + 1);
      },
      () => setState('failed'),
    );
    // Let the page show its words and photo first: setting up 3D would hold up their entrance
    const wait = window.setTimeout(() => {
      make.current(canvas, level).then(
        (s) => {
          if (gone) return s.dispose();
          scene = s;
          setState('ready');
        },
        () => !gone && setState('failed'),
      );
    }, 850);
    return () => {
      gone = true;
      stopWatching();
      clearTimeout(wait);
      scene?.dispose();
    };
  }, [level, restarts]);

  if (state === 'failed') return <>{fallback}</>;
  return <canvas key={restarts} ref={ref} aria-hidden className={cn('transition-opacity duration-700', state === 'ready' ? 'opacity-100' : 'opacity-0', className)} />;
}
