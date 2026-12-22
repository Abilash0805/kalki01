import { Helmet } from '@dr.pogodin/react-helmet';
import CtaBand from '@/components/CtaBand';
import PageHero from '@/components/motion/PageHero';
import ParallaxImage from '@/components/motion/ParallaxImage';
import ScrollWords from '@/components/motion/ScrollWords';
import { about, home } from '@/content';
import { mediaUrl } from '@/lib/media';

export default function AboutPage() {
  const [mission, ...missionRest] = about.mission.body.split('\n\n');
  return (
    <>
      <Helmet>
        <title>About Us — Kalki Foundations | Chennai Real Estate Developer</title>
        <meta name="description" content="Learn about Kalki Foundations — a Chennai-based real estate and property development company committed to transparency, quality and customer satisfaction." />
        <meta property="og:title" content="About Kalki Foundations" />
        <meta property="og:description" content="Chennai-based real estate developer committed to transparency, reliability and professional service." />
        <meta property="og:type" content="website" />
      </Helmet>
      <main>
        <PageHero heading={about.hero.heading} subheading={about.hero.subheading} scene="tower" />

        <section className="kf-gutter kf-section grid gap-12 lg:grid-cols-2 lg:gap-20 items-center">
          <ParallaxImage src={mediaUrl('pages/about/team')} alt="Three colleagues reviewing plans together at a table" className="aspect-[4/3] lg:aspect-[5/6]" imgClassName="object-[60%_50%]" />
          <div>
            <h2 className="kf-h2 text-ink mb-8">{about.intro.heading}</h2>
            <div className="space-y-5 text-lg text-ink/75 leading-relaxed max-w-xl">
              <p>{about.intro.body1}</p>
              <p>{about.intro.body2}</p>
              <p>{about.intro.body3}</p>
            </div>
          </div>
        </section>

        <section className="bg-umber text-white">
          <div className="kf-gutter kf-section">
            <h2 className="kf-h3 text-gold mb-7">{about.mission.heading}</h2>
            <ScrollWords text={mission} className="text-[clamp(1.6rem,3.7vw,3.4rem)] leading-[1.18] tracking-[-0.03em] font-medium max-w-[21em]" />
            {missionRest.map((m) => <p key={m} className="text-lg text-white/75 leading-relaxed max-w-2xl mt-10">{m}</p>)}
          </div>
        </section>

        <section className="kf-gutter kf-section">
          <h2 className="kf-h2 text-ink mb-12 md:mb-16">Our core values</h2>
          <dl className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10">
            {about.values.map((v) => (
              <div key={v.id} className="border-t border-ink/20 pt-6 pb-12">
                <dt className="kf-h3 !text-2xl text-ink mb-3">{v.title}</dt>
                <dd className="text-lg text-ink/70 leading-relaxed">{v.detail}</dd>
              </div>
            ))}
          </dl>
        </section>

        <CtaBand heading={home.cta.heading} subheading={home.cta.subheading} />
      </main>
    </>
  );
}
