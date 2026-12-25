import { ArrowUpRight } from 'lucide-react';
import { useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { useRef } from 'react';
import { Link } from 'react-router';
import Photo from '@/components/Photo';
import type { projects } from '@/content';
import { squareSlot } from '@/lib/media';
import { useMotionLevel } from '@/lib/motionLevel';
import { useScrollProgress } from '@/lib/scroll';

type Project = (typeof projects)['items'][number];

/** Project poster that is raised upright like a site board as it scrolls in, with its
 *  two headline facts; links to the full details. For dark backgrounds. */
export default function ProjectCard({ project: p }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null);
  const level = useMotionLevel();
  const progress = useScrollProgress(ref, [0, 1], [1, 0.85]);
  const rotateX = useTransform(progress, [0, 1], [level === 'full' ? -68 : 0, 0]);
  const shade = useTransform(progress, [0, 1], [level === 'still' ? 0 : 0.7, 0]);
  return (
    <Link to={`/projects/${p.id}`} className="group flex flex-col">
      <div ref={ref} className="aspect-square [perspective:1100px]">
      <m.div style={{ rotateX }} className="relative h-full overflow-hidden rounded-3xl bg-white/5 origin-bottom">
        {/* Posters carry text up to their edges, so they must stay square and never zoom */}
        <Photo slot={squareSlot(p.image_slot)} sizes="(min-width: 1280px) 22vw, (min-width: 640px) 46vw, 92vw" alt={`${p.name} project poster, ${p.location}`} loading="lazy" width={1254} height={1254} className="h-full w-full object-cover" />
        <m.div aria-hidden style={{ opacity: shade }} className="absolute inset-0 bg-[#120e0b]" />
      </m.div>
      </div>
      <div className="flex items-start justify-between gap-4 mt-6">
        <div>
          <h3 className="kf-h3">{p.name}</h3>
          <p className="text-white/75 mt-1.5">{p.location}</p>
        </div>
        <span className="grid place-items-center shrink-0 h-12 w-12 rounded-full border border-white/35 transition-colors duration-300 group-hover:bg-gold group-hover:border-gold group-hover:text-ink"><ArrowUpRight size={20} /></span>
      </div>
      <dl className="mt-5">
        {p.facts.slice(0, 2).map((f) => (
          <div key={f.label} className="flex justify-between gap-4 border-t border-white/20 py-3">
            <dt className="text-white/75">{f.label}</dt>
            <dd className="font-medium text-right">{f.value}</dd>
          </div>
        ))}
      </dl>
    </Link>
  );
}
