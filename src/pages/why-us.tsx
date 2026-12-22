import CtaBand from '@/components/CtaBand';
import PageHero from '@/components/motion/PageHero';
import ParallaxImage from '@/components/motion/ParallaxImage';
import ScrollWords from '@/components/motion/ScrollWords';
import { whyus } from '@/content';
import { mediaUrl } from '@/lib/media';

export default function WhyUsPage() {
  return (
    <>
      <main>
        <PageHero heading={whyus.hero.heading} subheading={whyus.hero.subheading} scene="columns" />

        <section className="kf-gutter kf-section">
          <ScrollWords text={whyus.intro} className="text-[clamp(1.5rem,3.2vw,2.9rem)] leading-[1.22] tracking-[-0.03em] font-medium text-ink max-w-[25em]" />
        </section>

        <section className="bg-cream">
          <div className="kf-gutter kf-section grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <ParallaxImage src={mediaUrl('pages/services/joint-venture')} alt="Two people shaking hands over house plans" className="aspect-[4/3] lg:aspect-[4/5] lg:sticky lg:top-28 self-start" />
            <div>
              {whyus.reasons.map((r) => (
                <section key={r.id} className="border-t border-ink/20 last:border-b py-8 md:py-10">
                  <h2 className="kf-h3 text-ink mb-3">{r.title}</h2>
                  <p className="text-lg text-ink/75 leading-relaxed max-w-2xl">{r.detail}</p>
                </section>
              ))}
            </div>
          </div>
        </section>

        <CtaBand heading={whyus.cta.heading} subheading={whyus.cta.subheading} />
      </main>
    </>
  );
}
