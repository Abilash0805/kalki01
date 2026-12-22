import { Helmet } from '@dr.pogodin/react-helmet';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import CtaBand from '@/components/CtaBand';
import PageHero from '@/components/motion/PageHero';
import ParallaxImage from '@/components/motion/ParallaxImage';
import { services } from '@/content';
import { mediaUrl } from '@/lib/media';
import { cn } from '@/lib/utils';

export default function ServicesPage() {
  return (
    <>
      <Helmet>
        <title>Our Services — Kalki Foundations | Residential Plots, Construction, Land Development Chennai</title>
        <meta name="description" content="Kalki Foundations offers residential plots, CMDA/DTCP approved plots, residential construction, land development, joint ventures and real estate consultation in Chennai." />
        <meta property="og:title" content="Our Services — Kalki Foundations" />
        <meta property="og:description" content="Comprehensive real estate and construction services in Chennai — plots, construction, land development and more." />
        <meta property="og:type" content="website" />
      </Helmet>
      <main>
        <PageHero heading={services.hero.heading} subheading={services.hero.subheading} scene="villa" />
        <div className="kf-gutter kf-section grid gap-20 md:gap-32">
          {services.items.map((s, i) => (
            <section key={s.id} className="grid gap-8 lg:grid-cols-12 lg:gap-16 items-center">
              <ParallaxImage src={mediaUrl(s.image_slot)} alt={s.title} className={cn('aspect-[4/3] lg:col-span-7', i % 2 && 'lg:order-2')} />
              <div className="lg:col-span-5">
                <h2 className="kf-h2 !text-[clamp(1.9rem,3.2vw,3rem)] text-ink mb-5">{s.title}</h2>
                <p className="text-lg text-ink/75 leading-relaxed mb-8 max-w-lg">{s.description}</p>
                <Link to={`/contact?interest=${encodeURIComponent(s.title)}`} className="kf-btn kf-btn-line-dark">Enquire <ArrowUpRight size={18} className="kf-arrow" /></Link>
              </div>
            </section>
          ))}
        </div>
        <CtaBand heading={services.cta.heading} subheading={services.cta.subheading} />
      </main>
    </>
  );
}
