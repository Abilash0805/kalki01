import { ArrowUpRight, MessageCircle } from 'lucide-react';
import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import Faqs from '@/components/Faqs';
import PageHero from '@/components/motion/PageHero';
import ProjectGallery from '@/components/ProjectGallery';
import { projects, site } from '@/content';
import { projectPages } from '@/content/project-pages';
import Photo from '@/components/Photo';
import { mediaSize } from '@/lib/media';

type Project = (typeof projects)['items'][number];

/** One project's own page: what it is, its approvals and prices, and how to visit. */
export default function ProjectPage({ project: p }: { project: Project }) {
  const text = projectPages[p.id];
  const others = projects.items.filter((o) => o.id !== p.id);
  const [width, height] = mediaSize(p.image_slot);
  return (
    <main>
      <PageHero heading={text.heading} subheading={p.description} scene="plots" />

      <section aria-labelledby="details" className="kf-gutter kf-section">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex flex-wrap gap-x-2 text-ink/70">
            <li><Link to="/" className="hover:text-ink underline underline-offset-4">Home</Link> <span aria-hidden>/</span></li>
            <li><Link to="/projects" className="hover:text-ink underline underline-offset-4">Our Projects</Link> <span aria-hidden>/</span></li>
            <li aria-current="page" className="text-ink">{p.name}</li>
          </ol>
        </nav>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20 items-start">
          <Photo slot={p.image_slot} sizes="(min-width: 1024px) 46vw, 92vw" alt={`${p.name} project poster, ${p.location}`} width={width} height={height} loading="lazy" className="lg:sticky lg:top-28 h-auto w-full rounded-3xl" />
          <div>
            <h2 id="details" className="kf-h2 text-ink">{p.name} at a glance</h2>
            <p className="text-lg text-ink/75 leading-relaxed mt-6 mb-9 max-w-xl">{text.summary}</p>
            <dl className="border-b border-ink/15">
              {[{ label: 'Location', value: p.location }, { label: 'Type', value: p.type }, { label: 'Status', value: p.status }, ...p.facts].map((f) => (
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
              <a href={`https://wa.me/${site.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`Hello, I would like to know more about ${p.name}, ${p.location}.`)}`} target="_blank" rel="noopener noreferrer" className="kf-btn kf-btn-line-dark"><MessageCircle size={18} /> WhatsApp us</a>
            </div>
          </div>
        </div>
      </section>

      <ProjectGallery id={p.id} name={p.name} />

      <Faqs items={text.questions} heading={`Questions about ${p.name}`} className="border-t border-ink/10" />

      <section aria-labelledby="others" className="kf-gutter pb-20 md:pb-28">
        <h2 id="others" className="kf-h3 text-ink mb-6">Our other projects</h2>
        <ul className="border-b border-ink/15">
          {others.map((o) => (
            <li key={o.id} className="border-t border-ink/15">
              <Link to={`/projects/${o.id}`} className="group flex items-center justify-between gap-4 py-5">
                <span><span className="block font-semibold text-lg text-ink">{o.name}</span><span className="text-ink/70">{o.type} in {o.location}</span></span>
                <ArrowUpRight size={22} aria-hidden className="shrink-0 text-ochre transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <CtaBand heading={projects.cta.heading} subheading={projects.cta.subheading} />
    </main>
  );
}
