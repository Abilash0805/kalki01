import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import Faqs from '@/components/Faqs';
import PageHero from '@/components/motion/PageHero';
import { projects } from '@/content';
import Photo from '@/components/Photo';
import { mediaSize } from '@/lib/media';
import { useHashScroll } from '@/lib/useHashScroll';
import { cn } from '@/lib/utils';

export default function ProjectsPage() {
  useHashScroll();

  return (
    <>
      <main>
        <PageHero heading={projects.hero.heading} subheading={projects.hero.subheading} scene="plots" />

        {projects.items.map((p, i) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-name`} className={cn('kf-gutter kf-section', i % 2 && 'bg-cream')}>
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-20 items-start">
              <Photo slot={p.image_slot} sizes="(min-width: 1024px) 46vw, 92vw" alt={`${p.name} project poster, ${p.location}`} loading={i ? 'lazy' : 'eager'} width={mediaSize(p.image_slot)[0]} height={mediaSize(p.image_slot)[1]} className="lg:sticky lg:top-28 h-auto w-full rounded-3xl" />
              <div>
                <h2 id={`${p.id}-name`} className="kf-h2 text-ink">{p.name}</h2>
                <p className="text-xl text-ink/75 mt-3">{p.location}</p>
                <p className="text-lg text-ink/75 leading-relaxed mt-7 mb-9 max-w-xl">{p.description}</p>
                <dl className="border-b border-ink/15">
                  {[{ label: 'Type', value: p.type }, { label: 'Status', value: p.status }, ...p.facts].map((f) => (
                    <div key={f.label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-ink/15 py-4">
                      <dt className="text-ink/70">{f.label}</dt>
                      <dd className="font-semibold text-ink">{f.value}</dd>
                    </div>
                  ))}
                </dl>
                {p.nearby.length > 0 && (
                  <div className="mt-7">
                    <h3 className="text-ink/70 mb-3">Conveniently connected to</h3>
                    <ul className="flex flex-wrap gap-2">
                      {p.nearby.map((n) => <li key={n} className="rounded-full border border-ink/20 px-4 py-1.5 text-ink">{n}</li>)}
                    </ul>
                  </div>
                )}
                <div className="mt-9 flex flex-wrap gap-3">
                  <Link to={`/contact?interest=${encodeURIComponent(p.name)}`} className="kf-btn kf-btn-ink">Ask about {p.name} <ArrowUpRight size={18} className="kf-arrow" /></Link>
                  <Link to={`/projects/${p.id}`} className="kf-btn kf-btn-line-dark">{p.name} details</Link>
                </div>
              </div>
            </div>
          </section>
        ))}

        <p className="kf-gutter pb-16 text-ink/70 max-w-none">{projects.notice}</p>
        <Faqs page="/projects" className="border-t border-ink/10" />
        <CtaBand heading={projects.cta.heading} subheading={projects.cta.subheading} />
      </main>
    </>
  );
}
