import { useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { supports3D } from '@/lib/webgl';

interface Scene {
  dispose(): void;
}

interface Canvas3DProps {
  /** Loads the scene's code and starts it. Read once, when the canvas mounts. */
  create: (canvas: HTMLCanvasElement, still: boolean) => Promise<Scene>;
  className?: string;
  /** Shown instead when the browser cannot draw 3D. */
  fallback?: ReactNode;
}

/** Decorative 3D canvas: fades in once its scene is ready and cleans up after itself. */
export default function Canvas3D({ create, className, fallback = null }: Canvas3DProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const make = useRef(create);
  const still = !!useReducedMotion();
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>(() => (supports3D() ? 'loading' : 'failed'));

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let gone = false;
    let scene: Scene | undefined;
    // Let the page paint its words and photo first
    const wait = window.setTimeout(() => {
      make.current(canvas, still).then(
        (s) => {
          if (gone) return s.dispose();
          scene = s;
          setState('ready');
        },
        () => !gone && setState('failed'),
      );
    }, 60);
    return () => {
      gone = true;
      clearTimeout(wait);
      scene?.dispose();
    };
  }, [still]);

  if (state === 'failed') return <>{fallback}</>;
  return <canvas ref={ref} aria-hidden className={cn('transition-opacity duration-700', state === 'ready' ? 'opacity-100' : 'opacity-0', className)} />;
}
