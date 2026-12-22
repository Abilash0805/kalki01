import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import Faqs from '@/components/Faqs';
import PageHero from '@/components/motion/PageHero';
import PhotoFrame from '@/components/motion/PhotoFrame';
import { services } from '@/content';
import { useHashScroll } from '@/lib/useHashScroll';
import { photoAlt } from '@/lib/media';
import { cn } from '@/lib/utils';

export default function ServicesPage() {
  useHashScroll();
  return (
    <>
      <main>
        <PageHero heading={services.hero.heading} subheading={services.hero.subheading} scene="villa" />
        <div className="kf-gutter kf-section grid gap-20 md:gap-32">
          {services.items.map((s, i) => (
            <section key={s.id} id={s.id} className="grid gap-8 lg:grid-cols-2 lg:gap-20 items-center scroll-mt-28">
              <PhotoFrame slot={s.image_slot} alt={photoAlt[s.image_slot]} className={cn(i % 2 && 'lg:order-2')} />
              <div>
                <h2 className="kf-h2 !text-[clamp(1.9rem,3.2vw,3rem)] text-ink mb-5">{s.title}</h2>
                <p className="text-lg text-ink/75 leading-relaxed mb-8 max-w-lg">{s.description}</p>
                <Link to={`/contact?interest=${encodeURIComponent(s.title)}`} className="kf-btn kf-btn-line-dark">Enquire <ArrowUpRight size={18} className="kf-arrow" /></Link>
              </div>
            </section>
          ))}
        </div>
        <Faqs page="/services" heading="Questions about our services" className="border-t border-ink/10" />
        <CtaBand heading={services.cta.heading} subheading={services.cta.subheading} />
      </main>
    </>
  );
}
