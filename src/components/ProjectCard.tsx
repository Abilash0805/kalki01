import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import type { projects } from '@/content';
import { mediaUrl } from '@/lib/media';

type Project = (typeof projects)['items'][number];

/** Project poster with its two headline facts; links to the full details. For dark backgrounds. */
export default function ProjectCard({ project: p }: { project: Project }) {
  return (
    <Link to={`/projects#${p.id}`} className="group flex flex-col">
      <div className="overflow-hidden rounded-3xl aspect-square bg-white/5">
        <img src={mediaUrl(p.image_slot)} alt={`${p.name} project poster`} loading="lazy" width={1254} height={1254} className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105" />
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
