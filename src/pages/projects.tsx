import { Helmet } from '@dr.pogodin/react-helmet';
import { ArrowUpRight } from 'lucide-react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import CtaBand from '@/components/CtaBand';
import PageHero from '@/components/motion/PageHero';
import { projects } from '@/content';
import { mediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';

export default function ProjectsPage() {
  const { hash } = useLocation();

  // Arriving from a project card: go to that project once the page has settled.
  useEffect(() => {
    if (!hash) return;
    const id = window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 450);
    return () => window.clearTimeout(id);
  }, [hash]);

  return (
    <>
      <Helmet>
        <title>Our Projects — Kalki Foundations | Real Estate Projects in Chennai</title>
        <meta name="description" content="Explore Kalki Foundations' real estate projects in Chennai — residential plots, land development and construction projects. Contact us for current availability." />
        <meta property="og:title" content="Our Projects — Kalki Foundations" />
        <meta property="og:description" content="Real estate and construction projects by Kalki Foundations in Chennai, Tamil Nadu." />
        <meta property="og:type" content="website" />
      </Helmet>
      <main>
        <PageHero heading={projects.hero.heading} subheading={projects.hero.subheading} scene="plots" />

        {projects.items.map((p, i) => (
          <section key={p.id} id={p.id} aria-labelledby={`${p.id}-name`} className={cn('kf-gutter kf-section', i % 2 && 'bg-cream')}>
            <div className="grid gap-10 lg:grid-cols-2 lg:gap-20 items-start">
              <div className="lg:sticky lg:top-28 overflow-hidden rounded-3xl aspect-square">
                <img src={mediaUrl(p.image_slot)} alt={`${p.name} project poster`} loading={i ? 'lazy' : 'eager'} width={1254} height={1254} className="h-full w-full object-cover" />
              </div>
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
                <Link to={`/contact?interest=${encodeURIComponent(p.name)}`} className="kf-btn kf-btn-ink mt-9">Ask about {p.name} <ArrowUpRight size={18} className="kf-arrow" /></Link>
              </div>
            </div>
          </section>
        ))}

        <p className="kf-gutter pb-16 text-ink/70 max-w-none">{projects.notice}</p>
        <CtaBand heading={projects.cta.heading} subheading={projects.cta.subheading} />
      </main>
    </>
  );
}
